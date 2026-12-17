import { useTranslation } from 'react-i18next'
import type { GameState, IdentityState, PlayerState } from '../api/types'
import { useRecentLifeChanges } from '../hooks/useOptimistic'
import { clockText, useTurnClock, type TurnClock } from '../hooks/useTurnClock'
import { roman } from '../roman'
import { CommanderBackdrop } from './CommanderBackdrop'
import { FinishCountdown } from './FinishCountdown'
import { IconDrop } from './Icons'
import { PlaneCard } from './PlaneCard'
import { PlanarDieOverlay } from './PlanarDieOverlay'
import { cardName as planeName, planarCard } from '../planechase/cards'
import { cardName } from './IdentityPeek'
import { HiddenRoles } from './TreacheryResult'
import { cardById } from '../treachery/cards'
import { ROLE_COLOR } from '../treachery/roles'
import { hurryStage, useAudioUnlocked, useHurrySounds, type HurryStage } from '../turnAlert'

/**
 * Grid cell of each seat so the screen mirrors the table: the first half of the seats runs left to
 * right along the top, the rest comes back right to left along the bottom (clockwise seat order).
 * Neighbours at the table are neighbours on screen.
 */
export function tableLayout(count: number): { cols: number; rows: number; cells: { row: number; col: number }[] } {
  if (count <= 2) return { cols: Math.max(count, 1), rows: 1, cells: Array.from({ length: count }, (_, i) => ({ row: 1, col: i + 1 })) }
  const cols = Math.ceil(count / 2)
  const cells = Array.from({ length: count }, (_, i) => (i < cols ? { row: 1, col: i + 1 } : { row: 2, col: cols - (i - cols) }))
  return { cols, rows: 2, cells }
}

const JUDGES = Array.from({ length: 7 }, (_, i) => `/judge-${i + 1}.webp`)

/** Judging cat for one overtime: random-looking but fixed for a player's turn, the same on every screen. */
export function judgeFor(playerId: string, round: number): string {
  let h = round
  for (const ch of playerId) h = (h * 31 + ch.charCodeAt(0)) | 0
  return JUDGES[Math.abs(h) % JUDGES.length]
}

/** Full-screen live board for the room display: no scrolling, no interaction. */
export function ScreenBoard({ game }: { game: GameState }) {
  const { cols, rows, cells } = tableLayout(game.players.length)
  const recent = useRecentLifeChanges(game)
  const names = Object.fromEntries(game.players.map((p) => [p.playerId, p.displayName]))
  const clock = useTurnClock(game)
  const turn = game.turn
  const { t } = useTranslation()
  const turnState = turn?.skipAt ? t('turn.skipping') : turn?.paused ? t('turn.paused') : turn?.combat ? t('turn.inCombat') : null
  // End-of-turn alert: the active tile glows and the room screen plays the same sounds as the phone.
  const stage: HurryStage = game.mode === 'Blitz' ? hurryStage(clock, turn?.limitSeconds) : 'idle'
  const secondsLeft = clock?.remainingMs != null ? Math.ceil(clock.remainingMs / 1000) : null
  useHurrySounds(stage, secondsLeft, useAudioUnlocked(), false)
  // Blitz overtime: the late player's tile takes the whole screen until their turn ends.
  const judged = clock?.overtime ? game.players.find((p) => p.playerId === turn?.activePlayerId) : undefined

  return (
    <div className="flex h-dvh flex-col gap-4 px-6 pt-5 pb-6">
      <FinishCountdown game={game} />
      {turn && (
        <header className="flex items-center gap-4 text-[clamp(0.9rem,2.2vh,1.4rem)] uppercase tracking-[0.2em] text-muted">
          <span aria-hidden className="h-px flex-1 bg-rule-soft" />
          <span>
            <span className="font-display text-[clamp(1.3rem,3.2vh,2.2rem)] tracking-[0.08em] normal-case text-parchment">
              {t('turn.round', { n: roman(turn.round) })}
            </span>
            {game.mode === 'Blitz' && ' · Blitz'}
          </span>
          <span aria-hidden className="h-px flex-1 bg-rule-soft" />
        </header>
      )}
      {game.treachery && <HiddenRoles game={game} className="text-[clamp(0.9rem,2.4vh,1.4rem)]" />}
      {judged && clock && turn ? (
        <Judged game={game} player={judged} recent={recent} clock={clock} turnState={turnState} judge={judgeFor(judged.playerId, turn.round)} />
      ) : (
        <div className="flex min-h-0 flex-1 gap-4">
          <div
            className="grid min-h-0 flex-1 gap-4"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
          >
            {game.players.map((p, i) => (
              <Tile
                key={p.playerId}
                player={p}
                recent={recent[p.playerId]}
                names={names}
                cell={cells[i]}
                clock={turn?.activePlayerId === p.playerId ? clock : null}
                limitSeconds={turn?.limitSeconds ?? null}
                stage={turn?.activePlayerId === p.playerId ? stage : 'idle'}
                turnState={turnState}
                isHost={p.playerId === game.hostPlayerId}
                identity={game.identities?.find((i) => i.playerId === p.playerId)}
              />
            ))}
          </div>
          {game.planar && <CurrentPlane game={game} />}
        </div>
      )}
      <PlanarDieOverlay game={game} />
    </div>
  )
}

/** Planechase: the plane the table is on, large, beside the players. */
function CurrentPlane({ game }: { game: GameState }) {
  const { t, i18n } = useTranslation()
  const planar = game.planar!
  const card = planarCard(planar.currentCardId)
  const name = card ? planeName(card, i18n.language) : ''
  return (
    <aside className="flex w-[38%] shrink-0 flex-col justify-center gap-3" data-testid="screen-plane">
      <span className="text-[clamp(0.8rem,1.8vh,1.2rem)] uppercase tracking-[0.2em] text-muted">
        {card?.type === 'phenomenon' ? t('planechase.phenomenon') : t('planechase.current')}
      </span>
      <PlaneCard id={planar.currentCardId} alt={name} className="shadow-2xl" />
      <span className="font-display text-[clamp(1.2rem,3.4vh,2.4rem)] font-bold">{name}</span>
    </aside>
  )
}

/** The late player in large, the overtime running, a cat judging; the others' life in a strip below. */
function Judged({
  game,
  player,
  recent,
  clock,
  turnState,
  judge,
}: {
  game: GameState
  player: PlayerState
  recent: Record<string, number>
  clock: TurnClock
  turnState: string | null
  judge: string
}) {
  const { t } = useTranslation()
  const others = game.players.filter((p) => p.playerId !== player.playerId)
  const delta = recent[player.playerId]
  return (
    <>
      <section
        data-testid="judged"
        className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-2 overflow-hidden rounded-md border-[3px] border-ember bg-ink-raised"
      >
        {/* Only the frame pulses while the overtime runs, the text stays readable. */}
        <span
          aria-hidden
          className={`pointer-events-none absolute inset-0 z-10 rounded-md shadow-[inset_0_0_0_6px_rgba(208,87,60,0.35)] ${clock.frozen ? 'opacity-0' : 'animate-pulse'}`}
        />
        <CommanderBackdrop commander={player.commander} tone="brown" credit="text-[clamp(0.7rem,1.6vh,1rem)]" />
        <p className="relative text-[clamp(1rem,3vh,2rem)] uppercase tracking-[0.2em] text-ember">{t('screen.timeUp')}</p>
        <p className="relative max-w-full truncate px-6 font-display text-[clamp(2.5rem,9vh,6rem)] font-black drop-shadow">{player.displayName}</p>
        <p className="relative font-display text-[clamp(5rem,26vh,18rem)] leading-[0.9] font-black text-ember drop-shadow-lg">{clockText(clock)}</p>
        <p className="relative flex items-baseline gap-4 font-display text-[clamp(1.5rem,5vh,3.5rem)] text-parchment-2">
          <span>
            <span className="font-black text-parchment">{player.life}</span> {t('game.life')}
          </span>
          {delta ? <span className={`font-black ${delta > 0 ? 'text-parchment' : 'text-ember'}`}>{delta > 0 ? `+${delta}` : delta}</span> : null}
          {turnState && <span className="text-[0.7em] italic">{turnState}</span>}
        </p>
        <img src={judge} alt={t('screen.judging')} data-testid="judge" className="absolute bottom-4 left-4 h-[24vh] w-auto drop-shadow-2xl" />
      </section>
      <ul className="flex shrink-0 flex-wrap justify-center gap-x-10 gap-y-2 font-display text-[clamp(1.25rem,4vh,2.5rem)]">
        {others.map((p) => {
          const d = recent[p.playerId]
          const out = p.isEliminated || p.conceded
          return (
            <li key={p.playerId} className={`flex items-baseline gap-3 ${out ? 'text-faint line-through' : ''}`}>
              <span className="text-parchment-2">{p.displayName}</span>
              <span className="font-black">{p.life}</span>
              {d ? <span className={`text-[0.7em] font-black ${d > 0 ? 'text-parchment' : 'text-ember'}`}>{d > 0 ? `+${d}` : d}</span> : null}
            </li>
          )
        })}
      </ul>
    </>
  )
}

function Tile({
  player,
  recent,
  names,
  cell,
  clock,
  limitSeconds,
  stage,
  turnState,
  isHost,
  identity,
}: {
  player: PlayerState
  recent?: number
  names: Record<string, string>
  cell: { row: number; col: number }
  /** Turn clock when this player is the active one. */
  clock: TurnClock | null
  limitSeconds: number | null
  stage: HurryStage
  turnState: string | null
  isHost: boolean
  /** Revealed Treachery identity, if any. */
  identity?: IdentityState
}) {
  const { t, i18n } = useTranslation()
  const out = player.isEliminated || player.conceded
  const card = cardById(identity?.cardId)
  const overtime = !!clock?.overtime && !clock.frozen
  const damage = Object.entries(player.commanderDamage).filter(([, v]) => v > 0)
  const left = clock && clock.remainingMs !== null && limitSeconds ? Math.max(0, Math.min(1, clock.remainingMs / (limitSeconds * 1000))) : null
  const frame = clock
    ? overtime
      ? 'animate-pulse border-[3px] border-ember shadow-[0_0_0_6px_rgba(208,87,60,0.18)]'
      : stage === 'final'
        ? 'border-[3px] border-ember'
        : 'border-[3px] border-brass shadow-[0_0_0_6px_rgba(217,164,65,0.14)]'
    : out
      ? 'border border-rule-faint'
      : 'border border-rule-soft'
  return (
    <div
      className={`relative flex min-h-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-md p-2 ${
        out ? 'bg-ink text-faint' : 'bg-ink-raised text-parchment'
      } ${frame}`}
      style={{ gridRow: cell.row, gridColumn: cell.col }}
    >
      <CommanderBackdrop commander={player.commander} tone={out ? 'grey' : 'brown'} credit="text-[clamp(0.7rem,1.6vh,1rem)]" />
      {(stage === 'warn' || stage === 'final') && (
        <span
          aria-hidden
          data-testid="screen-hurry"
          data-stage={stage}
          className={`pointer-events-none absolute inset-0 z-10 rounded-md ${
            stage === 'warn' ? 'lca-breathe shadow-[inset_0_0_50px_8px_rgba(217,164,65,0.4)]' : 'lca-beat shadow-[inset_0_0_70px_16px_rgba(208,87,60,0.7)]'
          }`}
          key={stage === 'final' ? (clock?.remainingMs != null ? Math.ceil(clock.remainingMs / 1000) : 0) : 'warn'}
        />
      )}
      {identity && (
        <p
          className="relative max-w-full truncate text-[clamp(0.8rem,2vh,1.2rem)] tracking-[0.14em] uppercase drop-shadow"
          style={{ color: ROLE_COLOR[identity.role] }}
          data-testid="screen-identity"
        >
          {t(`treachery.role.${identity.role}`)}
          {card && <span className="tracking-normal normal-case italic"> · {cardName(card, i18n.language)}</span>}
        </p>
      )}
      <p
        className={`relative max-w-full truncate font-display text-[clamp(1.25rem,4vh,2.4rem)] drop-shadow ${
          clock ? 'font-bold text-brass' : ''
        } ${out ? 'line-through' : ''}`}
      >
        {player.displayName}
        {isHost && !out && <span className="ml-2 font-sans text-[clamp(0.8rem,2vh,1.1rem)] italic text-brass">{t('game.host')}</span>}
      </p>
      <p className="relative font-display text-[clamp(4rem,17vh,12rem)] leading-[0.95] font-black drop-shadow-lg">{player.life}</p>
      {recent ? (
        <span
          className={`absolute top-3 right-4 font-display text-[clamp(1.5rem,5vh,4rem)] font-black ${recent > 0 ? 'text-parchment' : 'text-ember'}`}
        >
          {recent > 0 ? `+${recent}` : recent}
        </span>
      ) : null}
      {clock && (
        <div className="relative flex w-[72%] items-center gap-4">
          <span
            className={`font-display text-[clamp(1.5rem,5.5vh,3.5rem)] ${
              clock.frozen ? 'font-medium text-muted' : overtime || stage === 'final' ? 'font-black text-ember' : stage === 'warn' ? 'font-medium text-brass' : 'font-medium'
            }`}
          >
            {clockText(clock)}
          </span>
          {left !== null && (
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-rule-soft">
              <span className={`block h-1.5 ${overtime || stage === 'final' ? 'bg-ember' : 'bg-brass'}`} style={{ width: `${overtime ? 100 : left * 100}%` }} />
            </span>
          )}
          {turnState && <span className="text-[clamp(0.9rem,2.4vh,1.6rem)] italic text-parchment-2">{turnState}</span>}
        </div>
      )}
      <div className="relative flex flex-wrap justify-center gap-x-5 text-[clamp(0.9rem,2.6vh,1.6rem)] text-parchment-2">
        {player.poison > 0 && (
          <span className="flex items-center gap-1.5">
            <IconDrop width="1em" height="1em" />
            {player.poison}
          </span>
        )}
        {damage.map(([source, value]) => (
          <span key={source}>
            {t('game.from', { name: names[source] ?? '?' })} <span className="font-display">{value}</span>
          </span>
        ))}
      </div>
      {out && (
        <p className="relative font-display text-[clamp(1rem,3vh,2rem)] italic text-parchment-2">
          {player.conceded ? t('game.conceded') : t('game.eliminated')}
        </p>
      )}
    </div>
  )
}
