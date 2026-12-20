import { getSessionProfile } from "@/lib/auth";
import { ContentNotice } from "@/components/safety/ContentNotice";
import { cloudflareVoiceConfig, ttsModel } from "@/lib/ai/providers/voice/cloudflare-voice";
import { AudioStudio } from "@/components/voice/AudioStudio";

export default async function AudioStudioPage() {
  const { profile } = await getSessionProfile();
  const engineReady = Boolean(cloudflareVoiceConfig() && ttsModel());
  return (
    <main className="mx-auto max-w-4xl space-y-6 p-5 md:p-10">
      <div><p className="text-sm font-semibold tracking-widest text-violet-500">GLADYS AI · STUDIO</p><h1 className="mt-2 text-3xl font-semibold">Studio Audio</h1><p className="mt-2 opacity-70">Transforme tes textes, audios et vidéos en narrations.</p></div>
      <p className="inline-block rounded-xl border border-current/15 px-4 py-2 text-sm">Crédits disponibles : {profile?.credits ?? 0}</p>
      <ContentNotice />
      {!engineReady && <p className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">Le moteur vocal n’est pas encore configuré sur le serveur. Ajoute CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID et CLOUDFLARE_MODEL_TTS dans les secrets Cloudflare pour activer la génération.</p>}
      <AudioStudio credits={profile?.credits ?? 0} engineReady={engineReady} />
    </main>
  );
}
