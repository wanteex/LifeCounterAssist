import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import type { GameState, PlanarDieFace, PlanarRoll } from '../api/types'
import { faceKey } from './PlanarBar'

const ROLL_MS = 2600
const RESULT_MS = 3500

// Cube faces: where each sits, and the cube rotation (x, y in degrees) that turns it towards the viewer.
type Side = 'front' | 'back' | 'right' | 'left' | 'top' | 'bottom'
const SIDES: Record<Side, { place: string; toFront: [number, number] }> = {
  front: { place: 'rotateY(0deg)', toFront: [0, 0] },
  back: { place: 'rotateY(180deg)', toFront: [0, 180] },
  right: { place: 'rotateY(90deg)', toFront: [0, -90] },
  left: { place: 'rotateY(-90deg)', toFront: [0, 90] },
  top: { place: 'rotateX(90deg)', toFront: [-90, 0] },
  bottom: { place: 'rotateX(-90deg)', toFront: [90, 0] },
}
// One Chaos face, one Planeswalk face, four blanks.
const FACE_OF: Record<Side, PlanarDieFace> = { front: 'Chaos', right: 'Planeswalk', back: 'Blank', left: 'Blank', top: 'Blank', bottom: 'Blank' }
const BLANKS: Side[] = ['back', 'left', 'top', 'bottom']
// Planeswalk and chaos symbols, approximated with text glyphs.
const GLYPH: Record<PlanarDieFace, string> = { Blank: '', Chaos: '✺', Planeswalk: '⟁' }

const toneOf = (face: PlanarDieFace) => (face === 'Chaos' ? 'text-ember' : face === 'Planeswalk' ? 'text-brass' : 'text-parchment-2')

/** The side the die lands on; a blank roll picks one of the four blank sides, the same on every screen. */
function landingSide(roll: PlanarRoll): Side {
  if (roll.face === 'Chaos') return 'front'
  if (roll.face === 'Planeswalk') return 'right'
  return BLANKS[roll.number % BLANKS.length]
}

/** A cube thrown in from the left: it bounces across the screen, tumbling, and comes to rest on the rolled face. */
function Die({ roll }: { roll: PlanarRoll }) {
  const path = useRef<HTMLDivElement>(null)
  const cube = useRef<HTMLDivElement>(null)

  // Before the first paint: otherwise the cube shows one frame at rest, centred, Chaos face up.
  useLayoutEffect(() => {
    const [rx, ry] = SIDES[landingSide(roll)].toFront
    // Whole extra turns so it tumbles; the direction varies from roll to roll.
    const spinX = 360 * (3 + (roll.number % 2))
    const spinY = 360 * (2 + (roll.number % 3)) * (roll.number % 2 ? -1 : 1)
    const easing = 'cubic-bezier(0.2, 0.7, 0.3, 1)'
    const anims = [
      path.current?.animate(
        [
          { transform: 'translate(-75vw, -35vh)', offset: 0 },
          { transform: 'translate(-38vw, 0vh)', offset: 0.28 },
          { transform: 'translate(-20vw, -14vh)', offset: 0.45 },
          { transform: 'translate(-8vw, 0vh)', offset: 0.62 },
          { transform: 'translate(-2vw, -4vh)', offset: 0.76 },
          { transform: 'translate(0vw, 0vh)', offset: 0.88 },
          { transform: 'translate(0vw, 0vh)', offset: 1 },
        ],
        { duration: ROLL_MS, easing: 'ease-out', fill: 'forwards' },
      ),
      cube.current?.animate(
        [
          { transform: 'rotateX(0deg) rotateY(0deg)' },
          { transform: `rotateX(${rx + spinX}deg) rotateY(${ry + spinY}deg)` },
        ],
        { duration: ROLL_MS * 0.92, easing, fill: 'forwards' },
      ),
    ]
    return () => anims.forEach((a) => a?.cancel())
  }, [roll])

  const size = { '--s': '24vh' } as CSSProperties
  return (
    <div style={{ perspective: '1400px', ...size }} className="relative h-[var(--s)] w-[var(--s)]">
      <div ref={path} className="relative h-full w-full" style={{ transformStyle: 'preserve-3d', transform: 'translate(-75vw, -35vh)' }}>
        <div aria-hidden className="absolute -bottom-[6vh] left-1/2 h-[3vh] w-[80%] -translate-x-1/2 rounded-[50%] bg-black/50 blur-md" />
        <div ref={cube} className="relative h-full w-full" style={{ transformStyle: 'preserve-3d' }}>
          {(Object.keys(SIDES) as Side[]).map((side) => {
            const face = FACE_OF[side]
            return (
              <div
                key={side}
                className={`absolute inset-0 flex items-center justify-center rounded-[16%] border-[0.6vh] border-parchment-2 bg-ink-raised font-display text-[15vh] leading-none ${toneOf(face)}`}
                style={{ transform: `${SIDES[side].place} translateZ(calc(var(--s) / 2))`, backfaceVisibility: 'hidden' }}
              >
                {GLYPH[face]}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/** Room screen: each new planar roll is thrown across the screen, then its face is named in large. A roll made
 * before the page opened is not replayed. */
export function PlanarDieOverlay({ game }: { game: GameState }) {
  const { t } = useTranslation()
  const roll = game.planar?.lastRoll ?? null
  const seen = useRef<number>(roll?.number ?? 0)
  const [shown, setShown] = useState<{ roll: PlanarRoll; phase: 'rolling' | 'result' } | null>(null)

  // Keyed on the roll number: other game updates (life, turn) must not restart or cut the animation.
  const latest = useRef(roll)
  latest.current = roll
  const number = roll?.number ?? 0
  useEffect(() => {
    const current = latest.current
    if (!current || number <= seen.current) return
    seen.current = number
    setShown({ roll: current, phase: 'rolling' })
    const toResult = setTimeout(() => setShown({ roll: current, phase: 'result' }), ROLL_MS)
    const hide = setTimeout(() => setShown(null), ROLL_MS + RESULT_MS)
    return () => {
      clearTimeout(toResult)
      clearTimeout(hide)
    }
  }, [number])

  if (!shown) return null
  const roller = game.players.find((p) => p.playerId === shown.roll.playerId)?.displayName ?? '?'
  const result = shown.phase === 'result'

  return (
    <div className={`fixed inset-0 z-40 flex flex-col items-center justify-center gap-[7vh] overflow-hidden transition-colors duration-300 ${result ? 'bg-ink-deep/85' : 'bg-ink-deep'}`} data-testid="planar-die-overlay">
      <Die key={shown.roll.number} roll={shown.roll} />
      <div className={`flex flex-col items-center gap-[2vh] transition-opacity duration-300 ${result ? 'opacity-100' : 'opacity-0'}`}>
        <div className={`font-display text-[11vh] font-bold leading-none ${toneOf(shown.roll.face)}`}>{t(faceKey(shown.roll.face))}</div>
        <div className="text-[3vh] text-muted">{t('planechase.rolledBy', { name: roller })}</div>
      </div>
    </div>
  )
}
