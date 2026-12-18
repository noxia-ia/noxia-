import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { STORED_IMAGE_PATH_RE, STORED_VIDEO_PATH_RE, STORED_AUDIO_PATH_RE, ALLOWED_MIME_EXT, MAX_BYTES } from "./policy";
import type { StorageProvider } from "./index";

export type R2ObjectLike = {
  body: ReadableStream<Uint8Array>;
  httpMetadata?: { contentType?: string; cacheControl?: string };
  size?: number;
};
export type R2BucketLike = {
  put(key: string, value: ArrayBuffer | Uint8Array, options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }): Promise<unknown>;
  get(key: string): Promise<R2ObjectLike | null>;
  delete(key: string): Promise<void>;
};

export function getR2Bucket(): R2BucketLike {
  const { env } = getCloudflareContext();
  const bucket = (env as unknown as { GLADYS_MEDIA?: R2BucketLike }).GLADYS_MEDIA;
  if (!bucket) throw new Error("storage:r2_binding_missing");
  return bucket;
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
