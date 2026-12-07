import { BuiltInSoundProfile, CustomSoundAsset, SoundSettings } from '../types/keyboard';

let audioCtx: AudioContext | null = null;
const audioBufferCache = new Map<string, HTMLAudioElement>();

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playBuiltInSound(profile: BuiltInSoundProfile, volume01: number): void {
  if (profile === 'silent' || volume01 <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.connect(ctx.destination);

  if (profile === 'mechanical') {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.042);
    gain.gain.setValueAtTime(0.35 * volume01, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 0.05);
  } else if (profile === 'membrane') {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.035);
    gain.gain.setValueAtTime(0.24 * volume01, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 0.04);
  } else if (profile === 'typewriter') {
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(860, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.032);
    gain.gain.setValueAtTime(0.22 * volume01, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 0.04);
  } else if (profile === 'water') {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.06);
    gain.gain.setValueAtTime(0.26 * volume01, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 0.07);
  } else if (profile === 'pop') {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.028);
    gain.gain.setValueAtTime(0.25 * volume01, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 0.035);
  }
}

export function playCustomAudioAsset(asset: CustomSoundAsset, volume01: number): void {
  if (volume01 <= 0) return;
  try {
    let audio = audioBufferCache.get(asset.id);
    if (!audio || audio.src !== asset.dataUrl) {
      audio = new Audio(asset.dataUrl);
      audioBufferCache.set(asset.id, audio);
    }
    const clone = audio.cloneNode(true) as HTMLAudioElement;
    clone.volume = Math.max(0, Math.min(1, volume01));
    clone.play().catch(() => {});
  } catch {
    // Fallback
  }
}

export function playKeySound(
  soundSettings: SoundSettings,
  customSounds: CustomSoundAsset[],
  keyId?: string,
  themeSoundId?: string
): void {
  if (!soundSettings.enabled) return;
  const vol = Math.max(0, Math.min(1, soundSettings.volume / 100));
  if (vol <= 0) return;

  const assignedId = (keyId && soundSettings.perKeySoundIds[keyId]) || themeSoundId;
  if (assignedId) {
    const custom = customSounds.find((s) => s.id === assignedId);
    if (custom) {
      playCustomAudioAsset(custom, vol);
      return;
    }
    if (['mechanical', 'membrane', 'typewriter', 'water', 'pop', 'silent'].includes(assignedId)) {
      playBuiltInSound(assignedId as BuiltInSoundProfile, vol);
      return;
    }
  }

  playBuiltInSound(soundSettings.defaultProfile, vol);
}

export function playVoiceCueSound(soundSettings: SoundSettings, type: 'start' | 'erase'): void {
  if (!soundSettings.enabled || !soundSettings.voiceSoundEnabled) return;
  const vol = Math.max(0, Math.min(1, soundSettings.volume / 100));
  const ctx = getAudioContext();
  if (!ctx || vol <= 0) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  if (type === 'start') {
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.09);
  } else {
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(310, now + 0.09);
  }
  gain.gain.setValueAtTime(0.2 * vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.11);
}
