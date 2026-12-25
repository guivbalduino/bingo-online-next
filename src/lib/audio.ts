import {
  AUDIO_EXTENSIONS,
  ENABLE_TTS_FALLBACK,
  MAX_NUMBER,
  MIN_NUMBER,
  audioUrlFor,
  bingoCallAudioUrl,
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
  private bingoCache: HTMLAudioElement | null = null;
  private current: HTMLAudioElement | null = null;
  private ttsActive = false;
  private unlocked = false;
  private preloading = false;
  private preferredExt: (typeof AUDIO_EXTENSIONS)[number] = "mp3";
  private extResolved = false;
  private idleWaiters: Array<() => void> = [];
  private boundAudio: HTMLAudioElement | null = null;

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
    void this.getBingoAudio();
  }

  setVolume(volume: number): void {
    const next = Math.min(1, Math.max(0, volume));
    if (this.current) {
      this.current.volume = next;
    }
    for (const audio of this.cache.values()) {
      audio.volume = next;
    }
    if (this.bingoCache) {
      this.bingoCache.volume = next;
    }
  }

  stop(): void {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    this.ttsActive = false;
    this.unbindCurrent();
    if (this.current) {
      this.current.pause();
      this.current.currentTime = 0;
      this.current = null;
    }
    this.notifyIdle();
  }

  isBusy(): boolean {
    if (this.ttsActive) return true;
    if (!this.current) return false;
    return !this.current.paused && !this.current.ended;
  }

  waitUntilIdle(): Promise<void> {
    if (!this.isBusy()) return Promise.resolve();
    return new Promise((resolve) => {
      this.idleWaiters.push(resolve);
    });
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
      this.bindCurrent(audio);
      try {
        audio.currentTime = 0;
        await audio.play();
        return { ok: true, source: "file" };
      } catch {
        this.unbindCurrent();
        this.current = null;
      }
    }

    const allowTts = options.ttsFallback ?? ENABLE_TTS_FALLBACK;
    if (allowTts && this.speak(`${columnFor(number) ?? ""} ${number}`, volume)) {
      return { ok: true, source: "tts" };
    }

    this.notifyIdle();
    return {
      ok: false,
      reason: `Não foi possível tocar o áudio do número ${number}.`,
    };
  }

  async playBingo(options: PlayOptions): Promise<AudioPlayResult> {
    if (!options.enabled) {
      return { ok: false, reason: "Som desligado." };
    }

    await this.unlock();
    this.stop();

    const volume = Math.min(1, Math.max(0, options.volume));
    const audio = await this.getBingoAudio();

    if (audio) {
      audio.volume = volume;
      this.current = audio;
      this.bindCurrent(audio);
      try {
        audio.currentTime = 0;
        await audio.play();
        return { ok: true, source: "file" };
      } catch {
        this.unbindCurrent();
        this.current = null;
      }
    }

    const allowTts = options.ttsFallback ?? ENABLE_TTS_FALLBACK;
    if (allowTts && this.speak("Bingo!", volume, 1.2)) {
      return { ok: true, source: "tts" };
    }

    this.notifyIdle();
    return {
      ok: false,
      reason: "Não foi possível tocar o áudio de bingo.",
    };
  }

  private notifyIdle(): void {
    const waiters = this.idleWaiters;
    this.idleWaiters = [];
    for (const resolve of waiters) {
      resolve();
    }
  }

  private bindCurrent(audio: HTMLAudioElement): void {
    this.unbindCurrent();
    this.boundAudio = audio;
    audio.addEventListener("ended", this.handlePlaybackEnded);
    audio.addEventListener("error", this.handlePlaybackEnded);
  }

  private unbindCurrent(): void {
    if (!this.boundAudio) return;
    this.boundAudio.removeEventListener("ended", this.handlePlaybackEnded);
    this.boundAudio.removeEventListener("error", this.handlePlaybackEnded);
    this.boundAudio = null;
  }

  private handlePlaybackEnded = (): void => {
    this.unbindCurrent();
    this.current = null;
    this.notifyIdle();
  };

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

    this.preferredExt = "mp3";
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

  private async getBingoAudio(): Promise<HTMLAudioElement | null> {
    if (this.bingoCache) return this.bingoCache;

    await this.resolvePreferredExtension();

    for (const ext of [this.preferredExt, ...AUDIO_EXTENSIONS.filter((e) => e !== this.preferredExt)]) {
      const audio = new Audio(bingoCallAudioUrl(ext));
      audio.preload = "auto";
      const ok = await this.probe(audio);
      if (ok) {
        this.bingoCache = audio;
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

  private speak(text: string, volume: number, rate = 0.95): boolean {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return false;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "pt-BR";
    utterance.rate = rate;
    utterance.volume = Math.min(1, Math.max(0, volume));

    const voices = window.speechSynthesis.getVoices();
    const ptVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith("pt-br")) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("pt"));
    if (ptVoice) {
      utterance.voice = ptVoice;
    }

    const finish = () => {
      this.ttsActive = false;
      this.notifyIdle();
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    this.ttsActive = true;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    return true;
  }
}

export const bingoAudio = new BingoAudioPlayer();
