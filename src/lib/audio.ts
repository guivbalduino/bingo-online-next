import {
  AUDIO_EXTENSIONS,
  ENABLE_TTS_FALLBACK,
  MAX_NUMBER,
  MIN_NUMBER,
  audioUrlFor,
} from "./config";
import { columnFor } from "./bingo";

export type AudioPlayResult =
  | { ok: true; source: "file" | "tts" }
  | { ok: false; reason: string };

type PlayOptions = {
  enabled: boolean;
  volume: number;
  ttsFallback?: boolean;
};

class BingoAudioPlayer {
  private cache = new Map<number, HTMLAudioElement>();
  private current: HTMLAudioElement | null = null;
  private unlocked = false;
  private preloading = false;
  private preferredExt: (typeof AUDIO_EXTENSIONS)[number] = "wav";
  private extResolved = false;

  async unlock(): Promise<void> {
    if (this.unlocked || typeof window === "undefined") return;

    try {
      const silent = new Audio(
        "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=",
      );
      silent.volume = 0;
      await silent.play();
      silent.pause();
      this.unlocked = true;
    } catch {
      // Autoplay policies may still block; first real play will retry unlock.
      this.unlocked = true;
    }

    void this.resolvePreferredExtension();
    void this.preloadAll();
  }

  setVolume(volume: number): void {
    const next = Math.min(1, Math.max(0, volume));
    if (this.current) {
      this.current.volume = next;
    }
    for (const audio of this.cache.values()) {
      audio.volume = next;
    }
  }

  stop(): void {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (!this.current) return;
    this.current.pause();
    this.current.currentTime = 0;
    this.current = null;
  }

  async playNumber(number: number, options: PlayOptions): Promise<AudioPlayResult> {
    if (!options.enabled) {
      return { ok: false, reason: "Som desligado." };
    }

    await this.unlock();
    this.stop();

    const volume = Math.min(1, Math.max(0, options.volume));
    const audio = await this.getAudio(number);

    if (audio) {
      audio.volume = volume;
      this.current = audio;
      try {
        audio.currentTime = 0;
        await audio.play();
        return { ok: true, source: "file" };
      } catch {
        // Fall through to TTS.
      }
    }

    const allowTts = options.ttsFallback ?? ENABLE_TTS_FALLBACK;
    if (allowTts && this.speakNumber(number, volume)) {
      return { ok: true, source: "tts" };
    }

    return {
      ok: false,
      reason: `Não foi possível tocar o áudio do número ${number}.`,
    };
  }

  private async resolvePreferredExtension(): Promise<void> {
    if (this.extResolved) return;

    for (const ext of AUDIO_EXTENSIONS) {
      try {
        const response = await fetch(audioUrlFor(MIN_NUMBER, ext), { method: "HEAD" });
        if (response.ok) {
          this.preferredExt = ext;
          this.extResolved = true;
          return;
        }
      } catch {
        // try next
      }
    }

    this.preferredExt = "wav";
    this.extResolved = true;
  }

  private async getAudio(number: number): Promise<HTMLAudioElement | null> {
    await this.resolvePreferredExtension();

    const cached = this.cache.get(number);
    if (cached) return cached;

    for (const ext of [this.preferredExt, ...AUDIO_EXTENSIONS.filter((e) => e !== this.preferredExt)]) {
      const audio = new Audio(audioUrlFor(number, ext));
      audio.preload = "auto";
      const ok = await this.probe(audio);
      if (ok) {
        this.cache.set(number, audio);
        return audio;
      }
    }

    return null;
  }

  private probe(audio: HTMLAudioElement): Promise<boolean> {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(ok);
      };
      const onReady = () => finish(true);
      const onError = () => finish(false);
      const timer = window.setTimeout(() => finish(audio.readyState >= 2), 2500);
      const cleanup = () => {
        window.clearTimeout(timer);
        audio.removeEventListener("canplaythrough", onReady);
        audio.removeEventListener("loadeddata", onReady);
        audio.removeEventListener("error", onError);
      };

      audio.addEventListener("canplaythrough", onReady);
      audio.addEventListener("loadeddata", onReady);
      audio.addEventListener("error", onError);
      audio.load();
    });
  }

  private async preloadAll(): Promise<void> {
    if (this.preloading || typeof window === "undefined") return;
    this.preloading = true;

    await this.resolvePreferredExtension();

    const run = async () => {
      for (let n = MIN_NUMBER; n <= MAX_NUMBER; n += 1) {
        if (this.cache.has(n)) continue;
        try {
          const audio = new Audio(audioUrlFor(n, this.preferredExt));
          audio.preload = "auto";
          audio.load();
          this.cache.set(n, audio);
        } catch {
          // ignore individual preload failures
        }
        await new Promise((r) => setTimeout(r, 12));
      }
    };

    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(() => {
        void run();
      });
    } else {
      void run();
    }
  }

  private speakNumber(number: number, volume: number): boolean {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return false;
    }

    const letter = columnFor(number) ?? "";
    const utterance = new SpeechSynthesisUtterance(`${letter} ${number}`);
    utterance.lang = "pt-BR";
    utterance.rate = 0.95;
    utterance.volume = Math.min(1, Math.max(0, volume));

    const voices = window.speechSynthesis.getVoices();
    const ptVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith("pt-br")) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("pt"));
    if (ptVoice) {
      utterance.voice = ptVoice;
    }

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    return true;
  }
}

export const bingoAudio = new BingoAudioPlayer();
