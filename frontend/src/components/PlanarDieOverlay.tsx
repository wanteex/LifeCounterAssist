import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { DEFAULT_PLANAR_DIE, type GameState, type PlanarDieFace, type PlanarDieSettings, type PlanarRoll } from '../api/types'
import { cardName, chaosText, planarCard } from '../planechase/cards'
import { ROLL_MS } from '../planechase/timing'
import { faceKey } from './PlanarBar'
import { PlaneCard } from './PlaneCard'

const RESULT_MS = 3500
// Chaos and new plane: the result is named briefly, then the card stays up long enough to read.
const RESULT_FLASH_MS = 1500
const READ_MS = 15000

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
// Chaos faces are painted first in this order, then Planeswalk faces, then blanks.
const SIDE_ORDER: Side[] = ['front', 'right', 'back', 'left', 'top', 'bottom']

/** What each side of the cube shows, for the game's die settings. */
function facesOf(die: PlanarDieSettings): Record<Side, PlanarDieFace> {
  return Object.fromEntries(
    SIDE_ORDER.map((side, i) => [side, i < die.chaosFaces ? 'Chaos' : i < die.chaosFaces + die.planeswalkFaces ? 'Planeswalk' : 'Blank']),
  ) as Record<Side, PlanarDieFace>
}
// Planeswalk and chaos symbols, approximated with text glyphs.
const GLYPH: Record<PlanarDieFace, string> = { Blank: '', Chaos: '✺', Planeswalk: '⟁' }

const toneOf = (face: PlanarDieFace) => (face === 'Chaos' ? 'text-ember' : face === 'Planeswalk' ? 'text-brass' : 'text-parchment-2')

/** The side the die lands on: one of the sides showing the rolled face, the same on every screen. */
function landingSide(roll: PlanarRoll, faces: Record<Side, PlanarDieFace>): Side {
  const sides = SIDE_ORDER.filter((side) => faces[side] === roll.face)
  return sides.length ? sides[roll.number % sides.length] : 'front'
}

/** A cube thrown in from the left: it bounces across the screen, tumbling, and comes to rest on the rolled face. */
function Die({ roll, die }: { roll: PlanarRoll; die: PlanarDieSettings }) {
  const faces = facesOf(die)
  const path = useRef<HTMLDivElement>(null)
  const cube = useRef<HTMLDivElement>(null)

  // Before the first paint: otherwise the cube shows one frame at rest, centred, Chaos face up.
  useLayoutEffect(() => {
    const [rx, ry] = SIDES[landingSide(roll, faces)].toFront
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
            const face = faces[side]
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

type Show =
  | { kind: 'roll'; roll: PlanarRoll; phase: 'rolling' | 'result' }
  | { kind: 'chaos'; roll: PlanarRoll; cardId: string }
  | { kind: 'plane'; cardId: string }

/** Room screen: each new planar roll is thrown across the screen, then its result is shown. Chaos puts the plane
 * and its chaos ability in large; a new plane (rolled or walked to) is shown in large so the table can read it.
 * Rolls and planes from before the page opened are not replayed. */
export function PlanarDieOverlay({ game }: { game: GameState }) {
  const { t } = useTranslation()
  const roll = game.planar?.lastRoll ?? null
  const cardId = game.planar?.currentCardId ?? null
  const seenRoll = useRef<number>(roll?.number ?? 0)
  const seenCard = useRef<string | null>(cardId)
  const timers = useRef<number[]>([])
  const [shown, setShown] = useState<Show | null>(null)

  // A new sequence cancels the previous one; other game updates (life, turn) leave it alone.
  const play = (steps: [number, Show | null][]) => {
    timers.current.forEach(clearTimeout)
    timers.current = steps.map(([at, show]) => window.setTimeout(() => setShown(show), at))
  }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const latest = useRef(roll)
  latest.current = roll
  const number = roll?.number ?? 0
  useEffect(() => {
    const current = latest.current
    if (current && number > seenRoll.current) {
      seenRoll.current = number
      seenCard.current = cardId
      const rolling: Show = { kind: 'roll', roll: current, phase: 'rolling' }
      const result: Show = { kind: 'roll', roll: current, phase: 'result' }
      if (current.face === 'Chaos' && cardId)
        play([[0, rolling], [ROLL_MS, result], [ROLL_MS + RESULT_FLASH_MS, { kind: 'chaos', roll: current, cardId }], [ROLL_MS + RESULT_FLASH_MS + READ_MS, null]])
      else if (current.face === 'Planeswalk' && cardId)
        play([[0, rolling], [ROLL_MS, result], [ROLL_MS + RESULT_FLASH_MS, { kind: 'plane', cardId }], [ROLL_MS + RESULT_FLASH_MS + READ_MS, null]])
      else play([[0, rolling], [ROLL_MS, result], [ROLL_MS + RESULT_MS, null]])
    } else if (cardId && cardId !== seenCard.current) {
      // Walked to a new plane with the button.
      seenCard.current = cardId
      play([[0, { kind: 'plane', cardId }], [READ_MS, null]])
    }
  }, [number, cardId])

  if (!shown) return null
  if (shown.kind === 'chaos') return <ChaosReveal cardId={shown.cardId} />
  if (shown.kind === 'plane') return <PlaneReveal cardId={shown.cardId} />

  const roller = game.players.find((p) => p.playerId === shown.roll.playerId)?.displayName ?? '?'
  const result = shown.phase === 'result'
  return (
    <div className={`fixed inset-0 z-40 flex flex-col items-center justify-center gap-[7vh] overflow-hidden transition-colors duration-300 ${result ? 'bg-ink-deep/85' : 'bg-ink-deep'}`} data-testid="planar-die-overlay">
      <Die key={shown.roll.number} roll={shown.roll} die={game.planarDie ?? DEFAULT_PLANAR_DIE} />
      <div className={`flex flex-col items-center gap-[2vh] transition-opacity duration-300 ${result ? 'opacity-100' : 'opacity-0'}`}>
        <div className={`font-display text-[11vh] font-bold leading-none ${toneOf(shown.roll.face)}`}>{t(faceKey(shown.roll.face))}</div>
        <div className="text-[3vh] text-muted">{t('planechase.rolledBy', { name: roller })}</div>
      </div>
    </div>
  )
}

// Large enough to read from across the room, kept inside the screen.
const BIG_CARD = { width: 'min(58vw, 64vh * 936 / 672)' }

/** Chaos: the plane in large and its chaos ability spelled out. */
function ChaosReveal({ cardId }: { cardId: string }) {
  const { t, i18n } = useTranslation()
  const card = planarCard(cardId)
  const chaos = card ? chaosText(card, i18n.language) : ''
  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-[3vh] bg-ink-deep/95 px-[4vw]" data-testid="planar-chaos">
      <div className="font-display text-[8vh] font-bold leading-none text-ember">✺ {t('planechase.faceChaos')}</div>
      <div style={BIG_CARD}>
        <PlaneCard id={cardId} alt={card ? cardName(card, i18n.language) : ''} className="shadow-2xl" />
      </div>
      {chaos && <p className="max-w-[80vw] whitespace-pre-line text-center text-[3.4vh] leading-snug text-parchment">{chaos}</p>}
    </div>
  )
}

/** A new plane or phenomenon, in large, for the table to read. */
function PlaneReveal({ cardId }: { cardId: string }) {
  const { t, i18n } = useTranslation()
  const card = planarCard(cardId)
  const label = card?.type === 'phenomenon' ? t('planechase.newPhenomenon') : t('planechase.newPlane')
  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-[3vh] bg-ink-deep/95" data-testid="planar-reveal">
      <div className="text-[3vh] uppercase tracking-[0.25em] text-brass">⟁ {label}</div>
      <div style={BIG_CARD}>
        <PlaneCard id={cardId} alt={card ? cardName(card, i18n.language) : ''} className="shadow-2xl" />
      </div>
      <div className="font-display text-[6vh] font-bold leading-none">{card ? cardName(card, i18n.language) : ''}</div>
    </div>
  )
}
