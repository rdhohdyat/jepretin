import { useSyncExternalStore } from "react";

const KEY = "jepretin-sound";
const listeners = new Set<() => void>();
let context: AudioContext | undefined;
let enabled: boolean | undefined;

function isEnabled() {
  if (enabled === undefined) {
    try {
      enabled = localStorage.getItem(KEY) !== "off";
    } catch {
      enabled = true;
    }
  }
  return enabled;
}

export function useSound() {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    isEnabled,
    () => true,
  );
}

export function toggleSound() {
  enabled = !isEnabled();
  try {
    localStorage.setItem(KEY, enabled ? "on" : "off");
  } catch {
    // The choice still applies until the page reloads.
  }
  listeners.forEach((notify) => notify());
}

// Browsers only start audio from a tap, so call this in the click handler.
export function prepareSound() {
  try {
    context ??= new AudioContext();
    void context.resume().catch(() => {});
  } catch {
    // Photos work without sound.
  }
}

function ready() {
  return isEnabled() && context?.state === "running" ? context : undefined;
}

export function playTick(last: boolean) {
  const audio = ready();
  if (!audio) return;
  const now = audio.currentTime;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.frequency.value = last ? 1320 : 880;
  volume.gain.setValueAtTime(0.16, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
  tone.connect(volume).connect(audio.destination);
  tone.start(now);
  tone.stop(now + 0.15);
}

export function playShutter() {
  const audio = ready();
  if (!audio) return;
  // Two short bursts of noise: the shutter opening, then closing.
  for (const delay of [0, 0.09]) {
    const length = Math.round(audio.sampleRate * 0.05);
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < length; i++)
      samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
    const noise = audio.createBufferSource();
    const volume = audio.createGain();
    noise.buffer = buffer;
    volume.gain.value = 0.35;
    noise.connect(volume).connect(audio.destination);
    noise.start(audio.currentTime + delay);
  }
}
