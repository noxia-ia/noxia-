import "server-only";
import { ProviderError } from "@/lib/providers/errors";
import { matchesMagic } from "@/lib/storage/policy";

const DEEPGRAM_API = "https://api.deepgram.com";
const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

export function deepgramConfig(): { apiKey: string } | null {
  const apiKey = process.env.DEEPGRAM_API_KEY?.trim();
  return apiKey ? { apiKey } : null;
}

export async function deepgramTranscribe(
  apiKey: string,
  audio: Uint8Array,
  mime: string,
  signal?: AbortSignal,
): Promise<string> {
  if (!audio.byteLength || audio.byteLength > 10 * 1024 * 1024) {
    throw new ProviderError("RESULT_INVALID", "deepgram_stt_audio_size");
  }
  const contentType = (mime || "audio/webm").split(";")[0].trim() || "audio/webm";
  const url = new URL("/v1/listen", DEEPGRAM_API);
  url.searchParams.set("model", "nova-3");
  url.searchParams.set("language", "fr");
  url.searchParams.set("smart_format", "true");

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      signal,
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": contentType,
        Accept: "application/json",
      },
      body: audio as unknown as BodyInit,
    });
  } catch {
    throw new ProviderError("PROVIDER_UNAVAILABLE", "deepgram_stt_network");
  }
  if (!response.ok) {
    throw new ProviderError(response.status === 429 ? "PROVIDER_RATE_LIMIT" : "PROVIDER_UNAVAILABLE", `deepgram_stt_http_${response.status}`);
  }

  let data: {
    results?: {
      channels?: { alternatives?: { transcript?: unknown }[] }[];
    };
  };
  try {
    data = await response.json();
  } catch {
    throw new ProviderError("RESULT_INVALID", "deepgram_stt_invalid_json");
  }
  const transcript = data.results?.channels?.[0]?.alternatives?.[0]?.transcript;
  return typeof transcript === "string" ? transcript.trim() : "";
}

export async function deepgramSpeak(
  apiKey: string,
  text: string,
  signal?: AbortSignal,
): Promise<{ bytes: Uint8Array; mime: string }> {
  const url = new URL("/v2/speak", DEEPGRAM_API);
  url.searchParams.set("model", process.env.DEEPGRAM_TTS_MODEL?.trim() || "flux-camille-fr");
  url.searchParams.set("encoding", "mp3");

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      signal,
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({ text }),
    });
  } catch {
    throw new ProviderError("PROVIDER_UNAVAILABLE", "deepgram_tts_network");
  }
  if (!response.ok) {
    throw new ProviderError(response.status === 429 ? "PROVIDER_RATE_LIMIT" : "PROVIDER_UNAVAILABLE", `deepgram_tts_http_${response.status}`);
  }
  const mime = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() || "audio/mpeg";
  if (mime !== "audio/mpeg" && mime !== "audio/mp3") {
    throw new ProviderError("RESULT_INVALID", "deepgram_tts_not_mp3");
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!bytes.byteLength || bytes.byteLength > MAX_AUDIO_BYTES || !matchesMagic("audio/mpeg", bytes)) {
    throw new ProviderError("RESULT_INVALID", "deepgram_tts_invalid_audio");
  }
  return { bytes, mime: "audio/mpeg" };
}
