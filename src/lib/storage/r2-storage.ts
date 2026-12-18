import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { STORED_IMAGE_PATH_RE, STORED_VIDEO_PATH_RE, STORED_AUDIO_PATH_RE, ALLOWED_MIME_EXT, MAX_BYTES } from "./policy";
import type { StorageProvider } from "./index";

export type R2ObjectLike = {
  body: ReadableStream<Uint8Array>;
  httpMetadata?: { contentType?: string; cacheControl?: string };
  size?: number;
  range?: { offset?: number; length?: number; suffix?: number };
  httpEtag?: string;
};
export type R2BucketLike = {
  put(key: string, value: ArrayBuffer | Uint8Array, options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }): Promise<unknown>;
  get(key: string, options?: { range?: Headers }): Promise<R2ObjectLike | null>;
  head(key: string): Promise<{ size: number } | null>;
  delete(key: string): Promise<void>;
};

export function getR2Bucket(): R2BucketLike {
  const { env } = getCloudflareContext();
  const bucket = (env as unknown as { GLADYS_MEDIA?: R2BucketLike }).GLADYS_MEDIA;
  if (!bucket) throw new Error("storage:r2_binding_missing");
  return bucket;
}

// Lecture privée avec prise en charge des requêtes HTTP Range (lecture vidéo/audio avec recherche).
export async function getR2MediaResponse(
  key: string,
  request: Request,
  mimeType: string,
  disposition: "inline" | "attachment" = "inline",
): Promise<Response | null> {
  const bucket = getR2Bucket();
  let object: R2ObjectLike | null;
  try {
    const range = request.headers.has("If-Range") ? undefined : request.headers;
    object = await bucket.get(key, { range });
  } catch (error) {
    if (error instanceof Error && error.message.endsWith("(10039)")) {
      const head = await bucket.head(key);
      if (!head) return null;
      return new Response("Range Not Satisfiable", { status: 416, headers: { "Content-Range": `bytes */${head.size}`, "Cache-Control": "private, no-store" } });
    }
    throw error;
  }
  if (!object) return null;

  const headers = new Headers({
    "Content-Type": mimeType,
    "Content-Disposition": disposition,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  });
  if (object.httpEtag) headers.set("ETag", object.httpEtag);
  const range = object.range;
  if (range && typeof range.offset === "number" && typeof range.length === "number" && range.length > 0 && object.size !== undefined && range.length < object.size) {
    headers.set("Content-Range", `bytes ${range.offset}-${range.offset + range.length - 1}/${object.size}`);
    headers.set("Content-Length", String(range.length));
    return new Response(object.body, { status: 206, headers });
  }
  if (object.size !== undefined) headers.set("Content-Length", String(object.size));
  return new Response(object.body, { headers });
}

// Cloudflare R2 — médias uniquement. Les métadonnées et le suivi restent dans Supabase.
// Le bucket est privé : l'accès passe toujours par les routes /api/media authentifiées.
export class R2Storage implements StorageProvider {
  readonly id = "r2";

  async put(input: { path: string; bytes: Uint8Array; mimeType: string }): Promise<{ storedUrl: string }> {
    const ext = ALLOWED_MIME_EXT[input.mimeType];
    const isImage = input.mimeType.startsWith("image/");
    const isVideo = input.mimeType.startsWith("video/");
    const isAudio = input.mimeType.startsWith("audio/");
    const validPath = isImage ? STORED_IMAGE_PATH_RE.test(input.path) : isVideo ? STORED_VIDEO_PATH_RE.test(input.path) : isAudio ? STORED_AUDIO_PATH_RE.test(input.path) : false;
    const kind = isImage ? "image" : isVideo ? "video" : isAudio ? "audio" : null;
    if (!validPath || !kind || !ext || !input.path.endsWith(`.${ext}`)) throw new Error("storage:path_or_mime");
    if (input.bytes.byteLength === 0 || input.bytes.byteLength > MAX_BYTES[kind]) throw new Error("storage:size");

    const bytes = input.bytes.buffer.slice(input.bytes.byteOffset, input.bytes.byteOffset + input.bytes.byteLength) as ArrayBuffer;
    await getR2Bucket().put(input.path, bytes, {
      httpMetadata: { contentType: input.mimeType, cacheControl: "private, max-age=300" },
    });
    return { storedUrl: `/api/media/${kind}?path=${encodeURIComponent(input.path)}` };
  }

  async remove(path: string): Promise<void> {
    if (![STORED_IMAGE_PATH_RE, STORED_VIDEO_PATH_RE, STORED_AUDIO_PATH_RE].some(re => re.test(path))) throw new Error("storage:path");
    await getR2Bucket().delete(path);
  }
}
