import assert from "node:assert/strict";
import fs from "node:fs";

const read = (p) => fs.readFileSync(p, "utf8");
const storage = read("src/lib/storage/index.ts");
const r2 = read("src/lib/storage/r2-storage.ts");
const attachments = read("src/lib/attachments/service.ts");
const generated = read("src/lib/attachments/generate.ts");
const accountSettings = read("src/app/dashboard/settings/actions.ts");
const maintenance = read("src/app/api/cron/maintenance/route.ts");
const tts = read("src/app/api/voice/tts/route.ts");
const wrangler = read("wrangler.jsonc");

assert.match(storage, /\["r2",\s*\(\) => new R2Storage\(\)\]/);
assert.match(storage, /registry\.get\(r\.storage_provider\)/, "cleanup must use the provider recorded per asset");
assert.match(storage, /storage_provider: storage\.id/, "Supabase keeps media metadata");
assert.match(storage, /generationId: null/, "ephemeral TTS audio is tracked without a fake generation");
assert.match(tts, /persistTransientBytes/, "conversation voice output is persisted");
assert.match(r2, /getCloudflareContext\(\)/);
assert.match(r2, /GLADYS_MEDIA/);\nassert.match(r2, /getR2MediaResponse/);\nassert.match(r2, /Accept-Ranges/);\nassert.match(r2, /Content-Range/);
assert.match(r2, /STORED_IMAGE_PATH_RE/);
assert.match(r2, /STORED_VIDEO_PATH_RE/);
assert.match(r2, /STORED_AUDIO_PATH_RE/);
assert.match(wrangler, /"binding":\s*"GLADYS_MEDIA"/);
assert.match(wrangler, /"bucket_name":\s*"gladys-media"/);

for (const [kind, route] of [
  ["image", "src/app/api/media/image/route.ts"],
  ["audio", "src/app/api/media/audio/route.ts"],
  ["video", "src/app/api/media/video/route.ts"],
]) {
  const source = read(route);
  assert.match(source, /supabase\.auth\.getUser\(\)/, kind + " session");
  assert.match(source, /eq\("user_id", user\.id\)/, kind + " owner scope");
  assert.match(source, /storage_provider.*r2|r2.*storage_provider/s, kind + " provider routing");
  assert.match(source, /getR2MediaResponse|storage_provider.*r2/s, kind + " private R2 read");
}

assert.match(attachments, /const R2_PATH_PREFIX = "r2:"/);
assert.match(attachments, /getR2Bucket\(\)\.put\(/);
assert.match(attachments, /getR2Bucket\(\)\.get\(/);
assert.match(attachments, /getR2Bucket\(\)\.delete\(/);
assert.match(attachments, /storage_path: storagePath/, "only the object locator is stored in Supabase metadata");
assert.match(attachments, /ATTACHMENT_R2_KEY_RE\.test\(key\)/, "R2 attachment keys are validated before read and delete");
assert.match(attachments, /createAdminClient\(\)\.from\("chat_attachments"\)/);
assert.match(generated, /getR2Bucket\(\)\.put\(/, "generated PDFs and ZIPs go to R2");
assert.match(generated, /getR2Bucket\(\)\.get\(/, "generated documents can be downloaded from R2");
assert.match(generated, /removeAllGeneratedFilesForUser/);
assert.match(generated, /purgeExpiredGeneratedFiles/);
assert.match(maintenance, /purgeExpiredGeneratedFiles\(\)/, "scheduled maintenance removes expired generated documents");
assert.match(accountSettings, /removeAllForUser\(user\.id\)/, "account deletion cleans both media providers");
assert.match(accountSettings, /removeAllGeneratedFilesForUser\(user\.id\)/, "account deletion cleans generated documents");
console.log("r2-contract: OK (private media, R2 attachments and documents, Supabase metadata)");
