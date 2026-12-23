/** Génération pure d'un PDF A4 multipage en WinAnsi (accents français inclus). */
function escapePdfText(s: string): string {
  const special: Record<number, number> = { 0x20ac: 0x80, 0x2018: 0x91, 0x2019: 0x92, 0x201c: 0x93, 0x201d: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97 };
  return Array.from(s, character => {
    const code = character.codePointAt(0) ?? 0x3f;
    const byte = special[code] ?? (code <= 0xff && !(code >= 0x80 && code <= 0x9f) ? code : 0x3f);
    const value = String.fromCharCode(byte);
    return value === "\\" || value === "(" || value === ")" ? "\\" + value : value;
  }).join("");
}

/**
 * Génère un PDF basique (Helvetica, texte ASCII/latin1) à partir de lignes.
 * Suffisant pour livrer un document généré par l'IA sans dépendance externe.
 */
export function buildSimplePdf(title: string, lines: string[], opts?: { fontSize?: number; margin?: number }): Uint8Array {
  const fontSize = opts?.fontSize ?? 11;
  const margin = opts?.margin ?? 50;
  const pageWidth = 595; // A4
  const pageHeight = 842;
  const lineHeight = fontSize * 1.35;
  const maxLinesPerPage = Math.floor((pageHeight - 2 * margin) / lineHeight);

  const pages: string[][] = [];
  let current: string[] = [];
  for (const raw of [title, "", ...lines]) {
    const line = raw.slice(0, 200);
    if (current.length >= maxLinesPerPage) {
      pages.push(current);
      current = [];
    }
    current.push(line);
  }
  if (current.length) pages.push(current);
  if (pages.length === 0) pages.push([""]);

  const objects: string[] = [];
  const add = (s: string) => { objects.push(s); return objects.length; };

  // 1: Catalog
  add("<< /Type /Catalog /Pages 2 0 R >>");
  // 2: Pages (kids filled later)
  const kids: string[] = [];
  const contentIds: number[] = [];
  const pageIds: number[] = [];

  for (let i = 0; i < pages.length; i++) {
    const contentId = objects.length + 1 + pages.length; // reserved later
    contentIds.push(0); // placeholder
    pageIds.push(0);
  }

  // Rebuild cleanly
  const objs: (string | null)[] = [null]; // 1-indexed
  objs.push("<< /Type /Catalog /Pages 2 0 R >>"); // 1
  // pages object at 2
  const pageObjStart = 3;
  for (let i = 0; i < pages.length; i++) {
    const contentObjNum = pageObjStart + pages.length + i;
    objs.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Contents ${contentObjNum} 0 R /Resources << /Font << /F1 ${pageObjStart + 2 * pages.length} 0 R >> >> >>`
    );
  }
  // content streams
  for (const pageLines of pages) {
    let y = pageHeight - margin;
    const ops: string[] = ["BT", `/F1 ${fontSize} Tf`, `${margin} ${y} Td`];
    for (let li = 0; li < pageLines.length; li++) {
      if (li > 0) ops.push(`0 ${-lineHeight} Td`);
      ops.push(`(${escapePdfText(pageLines[li])}) Tj`);
    }
    ops.push("ET");
    const stream = ops.join("\n");
    objs.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  }
  // Font
  objs.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");

  // Fix pages kids
  const kidRefs = [];
  for (let i = 0; i < pages.length; i++) kidRefs.push(`${pageObjStart + i} 0 R`);
  objs[2] = `<< /Type /Pages /Kids [${kidRefs.join(" ")}] /Count ${pages.length} >>`;

  // Serialize
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (let i = 1; i < objs.length; i++) {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${i} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xrefPos = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objs.length}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < objs.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return new Uint8Array(Buffer.from(pdf, "latin1"));
}
