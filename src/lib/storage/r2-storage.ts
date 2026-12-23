import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { ALLOWED_MIME_EXT, MAX_BYTES, STORED_IMAGE_PATH_RE, STORED_VIDEO_PATH_RE, STORED_AUDIO_PATH_RE } from "./policy";
import type { StorageProvider } from "./index";

type R2Body = {
  body: ReadableStream<Uint8Array>;
  size: number;
  httpEtag?: string;
  httpMetadata?: { contentType?: string };
};
type R2BucketLike = {
  put(key: string, value: ArrayBufferView, options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }): Promise<unknown>;
  get(key: string, options?: { range?: Headers }): Promise<R2Body | null>;
  delete(key: string): Promise<void>;
};

export function getGladysMediaBucket(): R2BucketLike {
  return (getCloudflareContext().env as unknown as { GLADYS_MEDIA: R2BucketLike }).GLADYS_MEDIA;
}

// Tous les médias générés sont privés dans R2. Les routes applicatives contrôlent la session
// et la propriété dans stored_assets avant de servir le flux.
export class R2Storage implements StorageProvider {
  readonly id = "r2";

  async put(input: { path: string; bytes: Uint8Array; mimeType: string }): Promise<{ storedUrl: string }> {
    const isImage = input.mimeType.startsWith("image/");
    const isVideo = input.mimeType.startsWith("video/");
    const isAudio = input.mimeType.startsWith("audio/");
    const validPath = isImage ? STORED_IMAGE_PATH_RE.test(input.path) : isVideo ? STORED_VIDEO_PATH_RE.test(input.path) : isAudio ? STORED_AUDIO_PATH_RE.test(input.path) : false;
    const ext = ALLOWED_MIME_EXT[input.mimeType];
    const kind = isImage ? "image" : isVideo ? "video" : isAudio ? "audio" : null;
    if (!validPath || !ext || !kind || !input.path.endsWith(`.${ext}`)) throw new Error("storage:path_or_mime");
    if (input.bytes.byteLength === 0 || input.bytes.byteLength > MAX_BYTES[kind]) throw new Error("storage:size");
    await getGladysMediaBucket().put(input.path, input.bytes, {
      httpMetadata: { contentType: input.mimeType, cacheControl: "private, no-store" },
    });
    const mediaKind = kind;
    return { storedUrl: `/api/media/${mediaKind}?path=${encodeURIComponent(input.path)}` };
  }

  async remove(path: string): Promise<void> {
    if (![STORED_IMAGE_PATH_RE, STORED_VIDEO_PATH_RE, STORED_AUDIO_PATH_RE].some(pattern => pattern.test(path))) {
      throw new Error("storage:path");
    }
    await getGladysMediaBucket().delete(path);
  }
}
