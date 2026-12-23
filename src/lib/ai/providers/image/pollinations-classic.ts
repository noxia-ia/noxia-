import "server-only";
import type { ImageAsset, ImageJob, ImageProvider, ImageRequest } from "@/lib/ai/image/types";
import { inspectImageBytes, MAX_IMAGE_BYTES, type InspectedImage } from "@/lib/ai/image/bytes";
import { providerFetchBytes } from "@/lib/providers/http";
import { ProviderError } from "@/lib/providers/errors";
import { getStorageProvider, persistBytes, discardStored } from "@/lib/storage";
import { RATIO_SIZES, buildPrompt } from "./huggingface";
import { optimizeImagePrompt } from "@/lib/ai/media-params";

const BASE = "https://image.pollinations.ai/prompt/";
interface Shot extends InspectedImage { bytes: Uint8Array }

// Pollinations Classic : endpoint public sans clé, sans compte et sans paiement.
// Limite publiée : une image par 45 secondes et par IP, modèle Sana, maximum 768x768.
// Ce fournisseur n'utilise JAMAIS gen.pollinations.ai ni un modèle payant.
export class PollinationsClassicImage implements ImageProvider {
  readonly id = "pollinations-classic";

  async generate(req: ImageRequest, opts?: { signal?: AbortSignal; userId?: string; generationId?: string }): Promise<ImageJob> {
    if (req.count !== 1) throw new ProviderError("PROVIDER_UNAVAILABLE", "pollinations_classic_single_image_only");
    if (!opts?.userId || !opts.generationId) throw new ProviderError("PROVIDER_MISCONFIGURED", "pollinations_classic_no_context");
    if (!getStorageProvider()) throw new ProviderError("PROVIDER_MISCONFIGURED", "pollinations_classic_no_storage");
    const shots = await Promise.all(Array.from({ length: req.count }, () => this.render(req, opts.signal)));
    const stored: string[] = [];
    const images: ImageAsset[] = [];
    try {
      for (const shot of shots) {
        if (opts.signal?.aborted) throw new ProviderError("PROVIDER_TIMEOUT", "pollinations_classic_aborted");
        const saved = await persistBytes({ userId: opts.userId, generationId: opts.generationId, bytes: shot.bytes, mime: shot.mime, ext: shot.ext });
        stored.push(saved.path);
        images.push({ url: saved.storedUrl, storedUrl: saved.storedUrl, mimeType: shot.mime, width: shot.width, height: shot.height });
      }
    } catch (error) {
      await discardStored(stored);
      throw error instanceof ProviderError ? error : new ProviderError("GENERATION_FAILED", "pollinations_classic_storage");
    }
    return { status: "completed", result: { images } };
  }

  private async render(req: ImageRequest, signal?: AbortSignal): Promise<Shot> {
    const size = RATIO_SIZES[req.ratio];
    const scale = Math.min(1, 768 / Math.max(size.width, size.height));
    const width = Math.max(64, Math.round(size.width * scale));
    const height = Math.max(64, Math.round(size.height * scale));
    const prompt = optimizeImagePrompt(buildPrompt(req)).slice(0, 1500);
    const url = `${BASE}${encodeURIComponent(prompt)}?width=${width}&height=${height}&nologo=true`;
    const { bytes } = await providerFetchBytes(url, {
      method: "GET", signal, accept: "image/png, image/jpeg, image/webp",
    }, { maxBytes: MAX_IMAGE_BYTES });
    const info = inspectImageBytes(bytes, MAX_IMAGE_BYTES);
    return { ...info, bytes };
  }
}
