import { useEffect, useRef, useSyncExternalStore } from 'react'
import type { TurnClock } from './hooks/useTurnClock'

/** End-of-turn alert stage of a Blitz turn. */
export type HurryStage = 'idle' | 'warn' | 'final' | 'over'

/** Last seconds of the final countdown. */
export const FINAL_SECONDS = 5

/** Seconds left when the alert starts: the last third of the turn, between 5 and 20 s. */
export function warnSeconds(limitSeconds: number) {
  return Math.min(20, Math.max(FINAL_SECONDS, Math.round(limitSeconds / 3)))
}

/** Stage for a running Blitz clock; a frozen clock (pause, combat) shows no alert before 0. */
export function hurryStage(clock: TurnClock | null, limitSeconds: number | null | undefined): HurryStage {
  if (!clock || clock.remainingMs === null || !limitSeconds) return 'idle'
  if (clock.overtime) return 'over'
  if (clock.frozen) return 'idle'
  if (clock.remainingMs <= FINAL_SECONDS * 1000) return 'final'
  if (clock.remainingMs <= warnSeconds(limitSeconds) * 1000) return 'warn'
  return 'idle'
}

// ---- sound ---------------------------------------------------------------------------------------------

let ctx: AudioContext | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

function audio(): AudioContext | null {
  try {
    ctx ??= new AudioContext()
    ctx.onstatechange = notify
    return ctx
  } catch {
    return null
  }
}

/** Unlocks audio; browsers only allow it from a user gesture (a tap anywhere is enough). */
export function unlockAudio() {
  const c = audio()
  if (c && c.state === 'suspended') void c.resume().then(notify, () => {})
  notify()
}

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', unlockAudio, { capture: true })
  document.addEventListener('keydown', unlockAudio, { capture: true })
}

/** Whether sound can play right now (false until the page has been touched once). */
export function useAudioUnlocked() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => ctx?.state === 'running',
  )
}

const soundKey = 'lca.sound'

/** Sound preference of this device (on by default). */
export function soundEnabled() {
  try {
    return localStorage.getItem(soundKey) !== 'off'
  } catch {
    return true
  }
}

export function setSoundEnabled(on: boolean) {
  try {
    localStorage.setItem(soundKey, on ? 'on' : 'off')
  } catch {
    // Storage unavailable: the choice lasts until reload.
  }
  notify()
}

/** Live sound preference. */
export function useSoundEnabled() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    soundEnabled,
  )
}

function tone(freq: number, at: number, dur: number, gain = 0.18, type: OscillatorType = 'sine') {
  const c = ctx
  if (!c || c.state !== 'running') return
  try {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type
    o.frequency.value = freq
    const t = c.currentTime + at
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(c.destination)
    o.start(t)
    o.stop(t + dur + 0.05)
  } catch {
    // Audio unavailable: the light still shows.
  }
}

const SOUNDS = {
  warn: () => {
    tone(988, 0, 0.35)
    tone(784, 0.28, 0.5)
  },
  tick: (n: number) => tone(660 + (FINAL_SECONDS - n) * 120, 0, 0.09, 0.22, 'square'),
  over: () => {
    tone(523, 0, 0.22, 0.22, 'sawtooth')
    tone(392, 0.2, 0.22, 0.22, 'sawtooth')
    tone(262, 0.4, 0.5, 0.22, 'sawtooth')
  },
}

function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern)
  } catch {
    // Not supported (iOS).
  }
}

/**
 * Plays the alert of a stage: ding-dong when the alert starts, a rising tick each of the last seconds,
 * the buzzer at 0. Plays only while `enabled`; `vibrate` adds the phone buzz.
 */
export function useHurrySounds(stage: HurryStage, secondsLeft: number | null, enabled: boolean, withVibration: boolean) {
  const previous = useRef<{ stage: HurryStage; sec: number | null }>({ stage, sec: secondsLeft })
  useEffect(() => {
    const before = previous.current
    previous.current = { stage, sec: secondsLeft }
    if (!enabled) return
    if (stage === 'warn' && before.stage === 'idle') {
      SOUNDS.warn()
      if (withVibration) vibrate(200)
    } else if (stage === 'final' && secondsLeft !== null && secondsLeft !== before.sec) {
      SOUNDS.tick(secondsLeft)
      if (withVibration) vibrate(120)
    } else if (stage === 'over' && before.stage !== 'over' && before.stage !== 'idle') {
      SOUNDS.over()
      if (withVibration) vibrate([300, 150, 300])
    }
  }, [stage, secondsLeft, enabled, withVibration])
}
