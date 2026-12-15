import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { GameState, PlanarDieFace, PlanarRoll } from '../api/types'
import { faceKey } from './PlanarBar'

const ROLL_MS = 1500
const RESULT_MS = 3500
// Planeswalk and chaos symbols, approximated with text glyphs.
const GLYPH: Record<PlanarDieFace, string> = { Blank: '', Chaos: '✺', Planeswalk: '⟁' }
const SPIN: PlanarDieFace[] = ['Blank', 'Chaos', 'Blank', 'Planeswalk', 'Blank', 'Blank']

/** Room screen: each new planar roll tumbles for a moment, then its face takes the screen. A roll made
 * before the page opened is not replayed. */
export function PlanarDieOverlay({ game }: { game: GameState }) {
  const { t } = useTranslation()
  const roll = game.planar?.lastRoll ?? null
  const seen = useRef<number | null>(roll?.number ?? 0)
  const [shown, setShown] = useState<{ roll: PlanarRoll; phase: 'rolling' | 'result' } | null>(null)
  const [spin, setSpin] = useState(0)

  // Keyed on the roll number: other game updates (life, turn) must not restart or cut the animation.
  const latest = useRef(roll)
  latest.current = roll
  const number = roll?.number ?? 0
  useEffect(() => {
    const current = latest.current
    if (!current || number <= (seen.current ?? 0)) return
    seen.current = number
    setShown({ roll: current, phase: 'rolling' })
    const toResult = setTimeout(() => setShown({ roll: current, phase: 'result' }), ROLL_MS)
    const hide = setTimeout(() => setShown(null), ROLL_MS + RESULT_MS)
    return () => {
      clearTimeout(toResult)
      clearTimeout(hide)
    }
  }, [number])

  const rolling = shown?.phase === 'rolling'
  useEffect(() => {
    if (!rolling) return
    const id = setInterval(() => setSpin((n) => n + 1), 90)
    return () => clearInterval(id)
  }, [rolling])

  if (!shown) return null
  const face = rolling ? SPIN[spin % SPIN.length] : shown.roll.face
  const roller = game.players.find((p) => p.playerId === shown.roll.playerId)?.displayName ?? '?'
  const tone = face === 'Chaos' ? 'text-ember' : face === 'Planeswalk' ? 'text-brass' : 'text-parchment-2'

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-[4vh] bg-ink-deep/85" data-testid="planar-die-overlay">
      <div
        className={`flex h-[34vh] w-[34vh] items-center justify-center rounded-[18%] border-4 border-parchment-2 bg-ink-raised font-display text-[22vh] leading-none ${tone}`}
        style={rolling ? { transform: `rotate(${(spin * 47) % 360}deg) scale(${0.9 + (spin % 3) * 0.05})` } : undefined}
      >
        {GLYPH[face]}
      </div>
      <div className={`font-display text-[11vh] font-bold leading-none ${rolling ? 'opacity-0' : tone}`}>{t(faceKey(shown.roll.face))}</div>
      <div className="text-[3vh] text-muted">{t('planechase.rolledBy', { name: roller })}</div>
    </div>
  )
}
