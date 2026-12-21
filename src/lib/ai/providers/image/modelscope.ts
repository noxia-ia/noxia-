import "server-only";
import type { ImageAsset, ImageJob, ImageProvider, ImageRequest } from "@/lib/ai/image/types";
import { inspectImageBytes, assertDeclaredMime, MAX_IMAGE_BYTES, type InspectedImage } from "@/lib/ai/image/bytes";
import { providerFetchBytes, providerFetchJson } from "@/lib/providers/http";
import { ProviderError } from "@/lib/providers/errors";
import { getStorageProvider, persistBytes, discardStored } from "@/lib/storage";
import { buildPrompt, RATIO_SIZES } from "./huggingface";
import { optimizeImagePrompt } from "@/lib/ai/media-params";

const API = "https://api-inference.modelscope.ai";
const OUTPUT_HOSTS = new Set(["modelhub-us-west-1.oss-us-west-1.aliyuncs.com"]);
interface Shot extends InspectedImage { bytes: Uint8Array }
const wait = (ms: number, signal?: AbortSignal) => new Promise<void>((resolve, reject) => {
  if (signal?.aborted) return reject(new ProviderError("PROVIDER_TIMEOUT", "modelscope_aborted"));
  const timer = setTimeout(resolve, ms);
  signal?.addEventListener("abort", () => { clearTimeout(timer); reject(new ProviderError("PROVIDER_TIMEOUT", "modelscope_aborted")); }, { once: true });
});

// ModelScope API-Inference image endpoint. Le quota dépend du modèle et du compte ; l'API peut consommer des Magicubes.
// Le fournisseur ne sera activé que si MODELSCOPE_API_KEY est fourni explicitement.
export class ModelScopeImage implements ImageProvider {
  readonly id = "modelscope";
  constructor(private readonly apiKey: string, private readonly model: string) {}

  async generate(req: ImageRequest, opts?: { signal?: AbortSignal; userId?: string; generationId?: string }): Promise<ImageJob> {
    if (req.count !== 1) throw new ProviderError("PROVIDER_UNAVAILABLE", "modelscope_single_image_only");
    if (!this.apiKey.trim() || !this.model.trim()) throw new ProviderError("PROVIDER_MISCONFIGURED", "modelscope_config");
    if (!opts?.userId || !opts.generationId) throw new ProviderError("PROVIDER_MISCONFIGURED", "modelscope_no_context");
    if (!getStorageProvider()) throw new ProviderError("PROVIDER_MISCONFIGURED", "modelscope_no_storage");
    const size = RATIO_SIZES[req.ratio];
    const started = await providerFetchJson(`${API}/v1/images/generations`, {
      method: "POST", signal: opts.signal,
      headers: { Authorization: `Bearer ${this.apiKey}`, "X-ModelScope-Async-Mode": "true" },
      body: { model: this.model, prompt: optimizeImagePrompt(buildPrompt(req)), size: `${size.width}x${size.height}`, n: 1 },
    }) as { task_id?: unknown };
    if (typeof started?.task_id !== "string" || !started.task_id || started.task_id.length > 200) {
      throw new ProviderError("RESULT_INVALID", "modelscope_missing_task");
    }

    let outputUrl: string | null = null;
    for (let i = 0; i < 22; i++) {
      await wait(5_000, opts.signal);
      const status = await providerFetchJson(`${API}/v1/tasks/${encodeURIComponent(started.task_id)}`, {
        method: "GET", signal: opts.signal,
        headers: { Authorization: `Bearer ${this.apiKey}`, "X-ModelScope-Task-Type": "image_generation" },
      }) as { task_status?: unknown; output_images?: unknown };
      if (status?.task_status === "FAILED") throw new ProviderError("PROVIDER_UNAVAILABLE", "modelscope_task_failed");
      if (status?.task_status === "SUCCEED") {
        const candidate = Array.isArray(status.output_images) ? status.output_images[0] : null;
        if (typeof candidate !== "string") throw new ProviderError("RESULT_INVALID", "modelscope_missing_image");
        let parsed: URL;
        try { parsed = new URL(candidate); } catch { throw new ProviderError("RESULT_INVALID", "modelscope_bad_image_url"); }
        if (parsed.protocol !== "https:" || !OUTPUT_HOSTS.has(parsed.hostname)) throw new ProviderError("RESULT_INVALID", "modelscope_untrusted_image_host");
        outputUrl = candidate;
        break;
      }
    }
    if (!outputUrl) throw new ProviderError("PROVIDER_TIMEOUT", "modelscope_poll_timeout");

    const { bytes, contentType } = await providerFetchBytes(outputUrl, {
      method: "GET", signal: opts.signal, accept: "image/png, image/jpeg, image/webp",
    }, { maxBytes: MAX_IMAGE_BYTES });
    const info = inspectImageBytes(bytes, MAX_IMAGE_BYTES);
    assertDeclaredMime(contentType, info.mime);
    const shot: Shot = { ...info, bytes };
    const saved: string[] = [];
    const images: ImageAsset[] = [];
    try {
      const stored = await persistBytes({ userId: opts.userId, generationId: opts.generationId, bytes: shot.bytes, mime: shot.mime, ext: shot.ext });
      saved.push(stored.path);
      images.push({ url: stored.storedUrl, storedUrl: stored.storedUrl, mimeType: shot.mime, width: shot.width, height: shot.height });
    } catch (error) {
      await discardStored(saved);
      throw error instanceof ProviderError ? error : new ProviderError("GENERATION_FAILED", "modelscope_storage");
    }
    return { status: "completed", result: { images } };
  }
}
