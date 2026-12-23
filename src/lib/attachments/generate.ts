import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteR2, getR2, isR2Path, putR2 } from "@/lib/r2";
import { randomUUID } from "crypto";
import { sanitizeName } from "./sniff";
import { buildSimplePdf } from "./pdf-writer";

// Génération à la volée de fichiers ZIP / PDF demandés par l'IA, stockés dans un bucket privé
// via la clé admin (aucune écriture navigateur). Téléchargement uniquement via route signée / API médiatisée.

export const GENERATED_BUCKET = "noxia-chat-generated"; // ancien bucket Supabase, conservé uniquement pour les fichiers déjà existants.
export const MAX_GENERATED_BYTES = 4 * 1024 * 1024; // 4 Mo
export const GENERATED_TTL_HOURS = 24;

export type GeneratedKind = "zip" | "pdf";

export interface GeneratedFileMeta {
  id: string;
  userId: string;
  kind: GeneratedKind;
  name: string;
  size: number;
  storagePath: string;
  expiresAt: string;
}

// ── CRC32 + ZIP stocké (même algo que le client folderToZip) ─────────────────────────────────────

function crcTable(): Uint32Array {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
}
const CRC_TABLE = crcTable();

function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function u16(v: DataView, o: number, n: number) { v.setUint16(o, n, true); }
function u32(v: DataView, o: number, n: number) { v.setUint32(o, n, true); }

export interface ZipEntry {
  path: string;
  data: Uint8Array;
}

/** Construit une archive ZIP méthode « stored » (sans compression). */
export function buildStoredZip(entries: ZipEntry[]): Uint8Array {
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const e of entries) {
    const name = new TextEncoder().encode(e.path.replace(/^\/+/, "").replace(/\\/g, "/"));
    const size = e.data.length;
    const crc = crc32(e.data);
    const lh = new Uint8Array(30 + name.length);
    const lv = new DataView(lh.buffer);
    u32(lv, 0, 0x04034b50); u16(lv, 4, 20); u16(lv, 6, 0x0800); u16(lv, 8, 0); u16(lv, 10, 0); u16(lv, 12, 0x21);
    u32(lv, 14, crc); u32(lv, 18, size); u32(lv, 22, size); u16(lv, 26, name.length); u16(lv, 28, 0);
    lh.set(name, 30);
    const ch = new Uint8Array(46 + name.length);
    const cv = new DataView(ch.buffer);
    u32(cv, 0, 0x02014b50); u16(cv, 4, 20); u16(cv, 6, 20); u16(cv, 8, 0x0800); u16(cv, 10, 0); u16(cv, 12, 0);
    u16(cv, 14, 0x21); u32(cv, 16, crc); u32(cv, 20, size); u32(cv, 24, size); u16(cv, 28, name.length); u32(cv, 42, offset);
    ch.set(name, 46);
    parts.push(lh, e.data);
    central.push(ch);
    offset += lh.length + size;
  }
  const cdSize = central.reduce((a, b) => a + b.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  u32(ev, 0, 0x06054b50); u16(ev, 8, entries.length); u16(ev, 10, entries.length); u32(ev, 12, cdSize); u32(ev, 16, offset);
  const out = new Uint8Array(offset + cdSize + 22);
  let p = 0;
  for (const c of [...parts, ...central, end]) { out.set(c, p); p += c.length; }
  return out;
}

// ── PDF texte minimal (1 page ou multi-pages simples) ───────────────────────────────────────────

// ── Persistance sécurisée ───────────────────────────────────────────────────────────────────────

export type GenerateResult =
  | { ok: true; id: string; name: string; kind: GeneratedKind; size: number; downloadPath: string }
  | { ok: false; message: string };

/**
 * Crée un ZIP ou un PDF, l'uploade dans le bucket privé, enregistre la métadonnée.
 * Retourne un chemin de téléchargement médiatisé (jamais d'URL publique signée longue durée).
 */
export async function generateAndStore(
  userId: string,
  kind: GeneratedKind,
  name: string,
  payload: { entries?: ZipEntry[]; lines?: string[]; title?: string }
): Promise<GenerateResult> {
  const safeName = sanitizeName(name);
  let bytes: Uint8Array;
  let mime: string;
  let finalName: string;

  if (kind === "zip") {
    const entries = payload.entries ?? [];
    if (entries.length === 0) return { ok: false, message: "ZIP vide." };
    let total = 0;
    for (const e of entries) {
      total += e.data.byteLength;
      if (total > MAX_GENERATED_BYTES) return { ok: false, message: "Contenu trop volumineux pour un ZIP généré." };
    }
    bytes = buildStoredZip(entries);
    mime = "application/zip";
    finalName = safeName.endsWith(".zip") ? safeName : `${safeName}.zip`;
  } else {
    const lines = payload.lines ?? [];
    if (lines.length === 0) return { ok: false, message: "PDF vide." };
    bytes = buildSimplePdf(payload.title || safeName, lines);
    if (bytes.byteLength > MAX_GENERATED_BYTES) return { ok: false, message: "PDF trop volumineux." };
    mime = "application/pdf";
    finalName = safeName.endsWith(".pdf") ? safeName : `${safeName}.pdf`;
  }

  if (bytes.byteLength > MAX_GENERATED_BYTES) {
    return { ok: false, message: `Fichier généré trop volumineux (${Math.round(MAX_GENERATED_BYTES / 1024 / 1024)} Mo max).` };
  }

  const id = randomUUID();
  const storagePath = `${userId}/${id}/${finalName}`;
  const db = createAdminClient();

  const storedPath = await putR2(`generated/${storagePath}`, bytes, mime).catch(() => null);
  if (!storedPath) return { ok: false, message: "Impossible d'enregistrer le fichier généré dans R2." };

  const expiresAt = new Date(Date.now() + GENERATED_TTL_HOURS * 3600_000).toISOString();
  const { error: insErr } = await db.from("chat_generated_files").insert({
    id,
    user_id: userId,
    kind,
    original_name: finalName,
    size_bytes: bytes.byteLength,
    storage_path: storedPath,
    expires_at: expiresAt,
  });

  if (insErr) {
    await deleteR2(storedPath).catch(() => undefined);
    return { ok: false, message: "Impossible d'enregistrer les métadonnées du fichier." };
  }

  return {
    ok: true,
    id,
    name: finalName,
    kind,
    size: bytes.byteLength,
    downloadPath: `/api/chat/generated?id=${id}`,
  };
}

/** Téléchargement sécurisé : vérifie propriétaire + non expiré, stream le fichier, optionnellement purge. */
export async function downloadGenerated(
  userId: string,
  fileId: string
): Promise<{ ok: true; bytes: Uint8Array; name: string; mime: string } | { ok: false; status: number; message: string }> {
  const db = createAdminClient();
  const { data: row, error } = await db
    .from("chat_generated_files")
    .select("id, user_id, kind, original_name, storage_path, expires_at, purged_at")
    .eq("id", fileId)
    .maybeSingle();

  if (error || !row) return { ok: false, status: 404, message: "Fichier introuvable." };
  if (row.user_id !== userId) return { ok: false, status: 403, message: "Accès refusé." };
  if (row.purged_at) return { ok: false, status: 410, message: "Fichier déjà supprimé." };
  if (new Date(row.expires_at) < new Date()) return { ok: false, status: 410, message: "Fichier expiré." };
  if (!row.storage_path) return { ok: false, status: 410, message: "Fichier indisponible." };

  let bytes: Uint8Array | null = null;
  try {
    if (isR2Path(row.storage_path)) bytes = await getR2(row.storage_path);
    else {
      const dl = await db.storage.from(GENERATED_BUCKET).download(row.storage_path);
      if (!dl.error && dl.data) bytes = new Uint8Array(await dl.data.arrayBuffer());
    }
  } catch { bytes = null; }
  if (!bytes) return { ok: false, status: 404, message: "Contenu introuvable." };
  const mime = row.kind === "pdf" ? "application/pdf" : "application/zip";
  return { ok: true, bytes, name: row.original_name, mime };
}
