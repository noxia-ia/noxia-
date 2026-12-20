import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type R2ObjectBodyLike = { arrayBuffer(): Promise<ArrayBuffer> };
type R2BucketLike = {
  put(key: string, value: Uint8Array, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  get(key: string): Promise<R2ObjectBodyLike | null>;
  delete(keys: string | string[]): Promise<unknown>;
};

async function bucket(): Promise<R2BucketLike> {
  const { env } = await getCloudflareContext({ async: true });
  const r2 = (env as unknown as { GLADYS_MEDIA?: R2BucketLike }).GLADYS_MEDIA;
  if (!r2) throw new Error("storage:r2_binding_missing");
  return r2;
}

export const R2_PATH_PREFIX = "r2:";
export const isR2Path = (path: string) => path.startsWith(R2_PATH_PREFIX);
export const r2Key = (path: string) => path.slice(R2_PATH_PREFIX.length);

export async function putR2(path: string, bytes: Uint8Array, mime: string): Promise<string> {
  const key = `chat/${path}`;
  await (await bucket()).put(key, bytes, { httpMetadata: { contentType: mime } });
  return R2_PATH_PREFIX + key;
}
export async function getR2(path: string): Promise<Uint8Array | null> {
  const obj = await (await bucket()).get(r2Key(path));
  return obj ? new Uint8Array(await obj.arrayBuffer()) : null;
}
export async function deleteR2(pathOrPaths: string | string[]): Promise<void> {
  const paths = (Array.isArray(pathOrPaths) ? pathOrPaths : [pathOrPaths]).filter(isR2Path).map(r2Key);
  if (paths.length) await (await bucket()).delete(paths);
}
