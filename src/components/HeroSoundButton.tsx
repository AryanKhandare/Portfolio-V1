import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';

export interface HeroSoundButtonProps {
  /** Optional path to a custom audio file in /public (falls back to built-in ambient synth if absent) */
  audioSrc?: string;
}

/**
 * Generates a Lusion-inspired warm spatial ambient soundscape via Web Audio API
 * with smooth exponential fade-in / fade-out and zero external asset dependencies.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lfoOsc: OscillatorNode | null = null;
  private oscs: OscillatorNode[] = [];
  private htmlAudio: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private usingCustomFile = false;
  private fadeTimer: number | null = null;

  /** Must be called synchronously inside a user click gesture so browsers unlock audio immediately */
  unlockSync() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.masterGain = master;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private initialized = false;

  async init(customSrc?: string) {
    this.unlockSync();
    if (this.initialized || !this.ctx || !this.masterGain) return;
    this.initialized = true;

    const ctx = this.ctx;
    const master = this.masterGain;

    // If customSrc is provided and returns audio/*, wire it through masterGain for smooth fades
    if (customSrc) {
      const encodedSrc = encodeURI(customSrc);
      try {
        const res = await fetch(encodedSrc, { method: 'HEAD' });
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.startsWith('audio/')) {
          const audio = new Audio(encodedSrc);
          audio.loop = true;
          audio.preload = 'auto';
          audio.crossOrigin = 'anonymous';
          const source = ctx.createMediaElementSource(audio);
          source.connect(master);
          this.htmlAudio = audio;
          this.mediaSource = source;
          this.usingCustomFile = true;
          return;
        }
      } catch {
        // Fall back cleanly to generative ambient synth
      }
    }

    // Warm low-pass filter for silky analog pad character (audible on laptop speakers & headphones)
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(920, ctx.currentTime);
    filter.Q.setValueAtTime(0.8, ctx.currentTime);
    filter.connect(master);

    // Gentle stereo delay network for depth & spaciousness
    const delay = ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.38, ctx.currentTime);
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.36, ctx.currentTime);
    delay.connect(feedback);
    feedback.connect(delay);
    feedback.connect(master);
    filter.connect(delay);

    // Slow breathing LFO modulating the low-pass cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.11, ctx.currentTime);
    lfoGain.gain.setValueAtTime(280, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    this.lfoOsc = lfo;

    // Lush Am9 atmospheric chord voicing tuned for both laptop speakers and headphones
    const voices: { freq: number; type: OscillatorType; gain: number; detune: number }[] = [
      { freq: 110.0, type: 'sine', gain: 0.28, detune: 0 },       // Warm bass A2
      { freq: 164.81, type: 'triangle', gain: 0.16, detune: -5 }, // Fifth E3
      { freq: 220.0, type: 'sine', gain: 0.2, detune: 6 },        // Octave A3
      { freq: 246.94, type: 'sine', gain: 0.14, detune: -4 },     // Ninth B3
      { freq: 329.63, type: 'triangle', gain: 0.1, detune: 4 },   // Shimmer E4
      { freq: 440.0, type: 'sine', gain: 0.06, detune: -3 },      // Air A4
    ];

    for (const v of voices) {
      const osc = ctx.createOscillator();
      const vGain = ctx.createGain();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.freq, ctx.currentTime);
      osc.detune.setValueAtTime(v.detune, ctx.currentTime);
      vGain.gain.setValueAtTime(v.gain, ctx.currentTime);
      osc.connect(vGain);
      vGain.connect(filter);
      osc.start();
      this.oscs.push(osc);
    }
  }

  async fadeIn(customSrc?: string) {
    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
    await this.init(customSrc);
    if (!this.ctx || !this.masterGain) return;

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    if (this.usingCustomFile && this.htmlAudio) {
      try {
        await this.htmlAudio.play();
      } catch {
        // Ignore play interruption
      }
    }

    const now = this.ctx.currentTime;
    const gain = this.masterGain.gain;
    // Natural normal playback volume
    const targetGain = this.usingCustomFile ? 0.6 : 0.4;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(gain.value, 0.0001), now);
    gain.linearRampToValueAtTime(targetGain, now + 1.4);
  }

  fadeOut() {
    if (!this.ctx || !this.masterGain) return;
    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }

    const now = this.ctx.currentTime;
    const gain = this.masterGain.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(gain.value, 0.0001), now);
    gain.exponentialRampToValueAtTime(0.0001, now + 1.0);

    this.fadeTimer = window.setTimeout(() => {
      if (this.usingCustomFile && this.htmlAudio) {
        this.htmlAudio.pause();
      }
      if (this.ctx && this.ctx.state === 'running') {
        void this.ctx.suspend();
      }
    }, 1050);
  }

  dispose() {
    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.src = '';
    }
    this.mediaSource?.disconnect();
    this.lfoOsc?.stop();
    this.oscs.forEach((o) => o.stop());
    this.oscs = [];
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close();
    }
    this.ctx = null;
    this.masterGain = null;
    this.initialized = false;
  }
}

/**
 * Generates a smooth SVG sine wave path between x=7 and x=25 inside a 32x32 viewBox.
 */
function buildWavePath(phase: number, amplitude: number): string {
  const startX = 7;
  const endX = 25;
  const steps = 18;
  const points: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = startX + (endX - startX) * t;
    // Taper amplitude to 0 at both endpoints for crisp rounded caps
    const envelope = Math.sin(t * Math.PI);
    const y = 16 + Math.sin(t * Math.PI * 2.5 - phase) * amplitude * envelope;
    points.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }

  return points.join(' ');
}

// Persistent module-level audio store so playback never drops when navigating between views
let sharedEngine: AmbientAudioEngine | null = null;
let globalIsPlaying = false;
const soundListeners = new Set<() => void>();

function getSharedEngine(): AmbientAudioEngine {
  if (!sharedEngine) {
    sharedEngine = new AmbientAudioEngine();
  }
  return sharedEngine;
}

function subscribeSound(listener: () => void): () => void {
  soundListeners.add(listener);
  return () => soundListeners.delete(listener);
}

function getSoundSnapshot(): boolean {
  return globalIsPlaying;
}

function toggleGlobalSound(audioSrc: string): void {
  const engine = getSharedEngine();
  globalIsPlaying = !globalIsPlaying;
  if (globalIsPlaying) {
    // Unlock AudioContext synchronously inside user click before any async work
    engine.unlockSync();
    void engine.fadeIn(audioSrc);
  } else {
    engine.fadeOut();
  }
  soundListeners.forEach((listener) => listener());
}

export const HeroSoundButton: React.FC<HeroSoundButtonProps> = ({
  audioSrc = '/audio/bransboynd-ambient-illusion-387698 (1).mp3',
}) => {
  const pathRef = useRef<SVGPathElement | null>(null);

  const isPlaying = useSyncExternalStore(subscribeSound, getSoundSnapshot, () => false);
  const [isHovered, setIsHovered] = useState(false);

  const isPlayingRef = useRef(isPlaying);
  const isHoveredRef = useRef(isHovered);
  isPlayingRef.current = isPlaying;
  isHoveredRef.current = isHovered;

  // Continuous smooth sine wave animation loop
  useEffect(() => {
    let rafId = 0;
    let phase = 0;
    let currentAmp = 0;

    const animate = () => {
      const targetAmp = isPlayingRef.current
        ? isHoveredRef.current
          ? 5.8
          : 4.8
        : isHoveredRef.current
          ? 2.2
          : 0.0;

      currentAmp += (targetAmp - currentAmp) * 0.14;

      if (isPlayingRef.current || isHoveredRef.current) {
        phase += isPlayingRef.current ? 0.11 : 0.06;
      }

      if (pathRef.current) {
        pathRef.current.setAttribute('d', buildWavePath(phase, currentAmp));
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleToggle = () => {
    toggleGlobalSound(audioSrc);
  };

  const strokeColor = isHovered ? '#1c1d20' : '#ffffff';

  return (
    <motion.button
      type="button"
      onClick={handleToggle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.93 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      aria-label={isPlaying ? 'Pause ambient background music' : 'Play ambient background music'}
      aria-pressed={isPlaying}
      className="relative w-10 h-10 rounded-full flex items-center justify-center cursor-pointer outline-none border border-white/15 transition-all duration-500 ease-out overflow-visible"
      style={{
        backgroundColor: isHovered
          ? '#ffffff'
          : isPlaying
            ? '#2a2d2c'
            : '#1c1d20',
        boxShadow: isHovered
          ? '0 0 22px rgba(255, 255, 255, 0.42), 0 8px 22px rgba(0,0,0,0.22)'
          : isPlaying
            ? '0 0 16px rgba(255, 255, 255, 0.2), 0 8px 20px rgba(0,0,0,0.22)'
            : '0 8px 20px rgba(0,0,0,0.18)',
      }}
    >
      {/* Soft Expanding Halo Ring on Hover / Active */}
      <motion.span
        aria-hidden="true"
        animate={
          isPlaying
            ? { scale: [1, 1.32, 1], opacity: [0.45, 0, 0.45] }
            : isHovered
              ? { scale: 1.18, opacity: 0.45 }
              : { scale: 1, opacity: 0 }
        }
        transition={
          isPlaying
            ? { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.35, ease: 'easeOut' }
        }
        className="pointer-events-none absolute inset-0 rounded-full border border-white/70"
      />

      {/* Animated Smooth Sine Wave SVG */}
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        className="relative z-10 pointer-events-none"
      >
        <path
          ref={pathRef}
          d="M 7 16 L 25 16"
          stroke={strokeColor}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transition: 'stroke 400ms ease' }}
        />
      </svg>
    </motion.button>
  );
};

export default HeroSoundButton;
