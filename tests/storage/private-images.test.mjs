import assert from "node:assert/strict";
import fs from "node:fs";

const migration = fs.readFileSync("supabase/migrations/0021_private_images.sql", "utf8");
const route = fs.readFileSync("src/app/api/media/image/route.ts", "utf8");
const storage = fs.readFileSync("src/lib/storage/supabase-storage.ts", "utf8");
const r2 = fs.readFileSync("src/lib/storage/r2-storage.ts", "utf8");
const registry = fs.readFileSync("src/lib/storage/index.ts", "utf8");
const wrangler = fs.readFileSync("wrangler.jsonc", "utf8");

assert.match(migration, /update\s+storage\.buckets/i);
assert.match(migration, /public\s*=\s*false/i);
assert.match(route, /STORED_IMAGE_PATH_RE/);
assert.match(route, /createSignedUrl/);
assert.match(route, /eq\("user_id", user\.id\)/);
assert.match(route, /getGladysMediaBucket\(\)\.get\(path\)/);
assert.match(storage, /\/api\/media\/\$\{mediaKind\}/);
assert.doesNotMatch(storage, /getPublicUrl\(/);
assert.match(r2, /getCloudflareContext\(\)\.env/);
assert.match(r2, /GLADYS_MEDIA/);
assert.match(r2, /\.put\(input\.path, input\.bytes/);
assert.match(r2, /\.delete\(path\)/);
assert.match(registry, /\["r2", \(\) => new R2Storage\(\)\]/);
assert.match(wrangler, /"STORAGE_PROVIDER": "r2"/);
assert.match(wrangler, /"binding": "GLADYS_MEDIA", "bucket_name": "gladys-media"/);
console.log("private-images + Cloudflare R2 tests: ok");
