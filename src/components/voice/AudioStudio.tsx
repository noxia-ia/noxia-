"use client";

import { useEffect, useRef, useState } from "react";

const MAX_TEXT = 4000;
const MAX_UPLOAD = 100 * 1024 * 1024;

type Mode = "text" | "import";

export function AudioStudio({ credits, engineReady }: { credits: number; engineReady: boolean }) {
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [transcript, setTranscript] = useState("");
  const [progress, setProgress] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);

  function setGeneratedAudio(blob: Blob) {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(URL.createObjectURL(blob));
  }

  async function generate() {
    if (!text.trim() || busy) return;
    setBusy(true); setNotice(""); setProgress("GLADYS prépare la voix…");
    try {
      const response = await fetch("/api/voice/tts", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: text.trim() }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(typeof data?.error === "string" ? data.error : "La génération audio a échoué.");
      }
      setGeneratedAudio(await response.blob());
      setProgress("Audio prêt.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Une erreur est survenue."); setProgress(""); }
    finally { setBusy(false); }
  }

  async function extractVideoAudio(videoFile: File): Promise<Blob> {
    if (typeof MediaRecorder === "undefined" || typeof AudioContext === "undefined") throw new Error("L’extraction audio vidéo n’est pas prise en charge par ce navigateur. Importe directement un fichier audio.");
    const video = document.createElement("video");
    video.preload = "auto"; video.muted = false; video.playsInline = true;
    const sourceUrl = URL.createObjectURL(videoFile);
    video.src = sourceUrl;
    videoRef.current = video;
    const context = new AudioContext();
    try {
      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error("Impossible de lire cette vidéo."));
        video.load();
      });
      const source = context.createMediaElementSource(video);
      const destination = context.createMediaStreamDestination();
      source.connect(destination);
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((v) => MediaRecorder.isTypeSupported(v));
      if (!mime) throw new Error("Format d’enregistrement audio non pris en charge.");
      const recorder = new MediaRecorder(destination.stream, { mimeType: mime });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      const finished = new Promise<Blob>((resolve, reject) => {
        recorder.onerror = () => reject(new Error("L’extraction audio a échoué."));
        recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType }));
      });
      await context.resume();
      recorder.start(500);
      await video.play();
      setProgress("Extraction de la piste audio de la vidéo…");
      await new Promise<void>((resolve, reject) => {
        video.onended = () => resolve();
        video.onerror = () => reject(new Error("La lecture de la vidéo a été interrompue."));
      });
      recorder.stop();
      return await finished;
    } finally {
      video.pause(); video.removeAttribute("src"); video.load();
      URL.revokeObjectURL(sourceUrl);
      await context.close().catch(() => undefined);
      videoRef.current = null;
    }
  }

  async function transcribe() {
    if (!file || busy) return;
    if (file.size > MAX_UPLOAD) { setNotice("Fichier trop volumineux (100 Mo maximum)."); return; }
    setBusy(true); setNotice(""); setProgress("Préparation du fichier…");
    try {
      let audioFile = file;
      if (file.type.startsWith("video/")) {
        const extracted = await extractVideoAudio(file);
        if (!extracted.size) throw new Error("Aucune piste audio détectée dans cette vidéo.");
        audioFile = new File([extracted], "gladys-extracted.webm", { type: extracted.type || "audio/webm" });
      }
      if (audioFile.size > 10 * 1024 * 1024) throw new Error("La piste audio dépasse la limite de 10 Mo. Utilise un fichier plus court.");
      const form = new FormData(); form.append("file", audioFile);
      setProgress("GLADYS transcrit le contenu…");
      const response = await fetch("/api/voice/transcribe", { method: "POST", body: form });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(typeof data?.error === "string" ? data.error : "La transcription a échoué.");
      const value = typeof data?.text === "string" ? data.text : "";
      setTranscript(value); setText(value); setMode("text"); setProgress("Texte extrait. Tu peux le modifier puis générer la voix.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Une erreur est survenue."); setProgress(""); }
    finally { setBusy(false); }
  }

  return <section className="space-y-6">
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Studio audio">
      <button type="button" onClick={() => setMode("text")} className={`rounded-xl px-4 py-3 text-sm font-semibold ${mode === "text" ? "bg-violet-600 text-white" : "border border-current/15"}`}>Texte vers Audio</button>
      <button type="button" onClick={() => setMode("import")} className={`rounded-xl px-4 py-3 text-sm font-semibold ${mode === "import" ? "bg-violet-600 text-white" : "border border-current/15"}`}>Vidéo / Audio vers Texte</button>
    </div>
    {mode === "text" ? <div className="space-y-4 rounded-2xl border border-current/10 p-4 md:p-6">
      <div><h2 className="text-xl font-semibold">Créer une narration</h2><p className="mt-1 text-sm opacity-70">Écris ou colle ton texte. GLADYS génère un fichier audio MP3 téléchargeable.</p></div>
      <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, MAX_TEXT))} maxLength={MAX_TEXT} rows={9} placeholder="Écris ici le texte à transformer en voix…" className="w-full resize-y rounded-xl border border-current/15 bg-transparent p-4 text-sm outline-none focus:border-violet-500" />
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs opacity-70"><span>{text.length.toLocaleString("fr-FR")} / {MAX_TEXT} caractères</span><span>Voix GLADYS configurée côté serveur</span></div>
      <button type="button" onClick={generate} disabled={!engineReady || busy || !text.trim()} className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">{busy ? "Génération…" : "Générer l’audio"}</button>
    </div> : <div className="space-y-4 rounded-2xl border border-current/10 p-4 md:p-6">
      <div><h2 className="text-xl font-semibold">Importer un fichier</h2><p className="mt-1 text-sm opacity-70">GLADYS extrait la parole d’un fichier audio ou de la piste audio d’une vidéo, puis prépare le texte à narrer.</p></div>
      <input type="file" accept="audio/*,video/*" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setNotice(""); setTranscript(""); }} className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-violet-600 file:px-4 file:py-2 file:text-white" />
      {file && <p className="text-sm opacity-70">{file.name} · {(file.size / 1024 / 1024).toFixed(1)} Mo</p>}
      <button type="button" onClick={transcribe} disabled={!file || busy || !engineReady} className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">{busy ? "Traitement…" : "Extraire le texte"}</button>
      {transcript && <p className="text-sm opacity-75">Transcription ajoutée dans l’éditeur Texte vers Audio.</p>}
      <p className="text-xs opacity-60">Limites : fichier vidéo 100 Mo maximum, piste audio extraite 10 Mo maximum. L’extraction vidéo dépend des capacités du navigateur.</p>
    </div>}
    {progress && <p className="text-sm" role="status">{progress}</p>}
    {notice && <p className="text-sm text-rose-500" role="alert">{notice}</p>}
    {audioUrl && <div className="space-y-3 rounded-2xl border border-current/10 p-4">
      <h3 className="font-semibold">Ton audio est prêt</h3>
      <audio controls src={audioUrl} className="w-full" />
      <a href={audioUrl} download="gladys-narration.mp3" className="inline-flex rounded-xl border border-current/20 px-4 py-2 text-sm font-semibold">Télécharger le MP3</a>
    </div>}
    <p className="text-xs opacity-60">Crédits disponibles : {credits}. La synthèse et la transcription utilisent les protections et le système de crédits déjà intégrés à GLADYS.</p>
  </section>;
}
