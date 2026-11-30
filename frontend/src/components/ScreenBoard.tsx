import { useTranslation } from 'react-i18next'
import type { GameState, PlayerState } from '../api/types'
import { useRecentLifeChanges } from '../hooks/useOptimistic'
import { clockText, useTurnClock, type TurnClock } from '../hooks/useTurnClock'
import { roman } from '../roman'
import { CommanderBackdrop } from './CommanderBackdrop'
import { FinishCountdown } from './FinishCountdown'
import { IconDrop } from './Icons'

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

/** Full-screen live board for the room display: no scrolling, no interaction. */
export function ScreenBoard({ game }: { game: GameState }) {
  const { cols, rows, cells } = tableLayout(game.players.length)
  const recent = useRecentLifeChanges(game)
  const names = Object.fromEntries(game.players.map((p) => [p.playerId, p.displayName]))
  const clock = useTurnClock(game)
  const turn = game.turn
  const { t } = useTranslation()
  const turnState = turn?.skipAt ? t('turn.skipping') : turn?.paused ? t('turn.paused') : turn?.combat ? t('turn.inCombat') : null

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
            turnState={turnState}
            isHost={p.playerId === game.hostPlayerId}
          />
        ))}
      </div>
    </div>
  )
}

function Tile({
  player,
  recent,
  names,
  cell,
  clock,
  limitSeconds,
  turnState,
  isHost,
}: {
  player: PlayerState
  recent?: number
  names: Record<string, string>
  cell: { row: number; col: number }
  /** Turn clock when this player is the active one. */
  clock: TurnClock | null
  limitSeconds: number | null
  turnState: string | null
  isHost: boolean
}) {
  const { t } = useTranslation()
  const out = player.isEliminated || player.conceded
  const overtime = !!clock?.overtime && !clock.frozen
  const damage = Object.entries(player.commanderDamage).filter(([, v]) => v > 0)
  const left = clock && clock.remainingMs !== null && limitSeconds ? Math.max(0, Math.min(1, clock.remainingMs / (limitSeconds * 1000))) : null
  const frame = clock
    ? overtime
      ? 'animate-pulse border-[3px] border-ember shadow-[0_0_0_6px_rgba(208,87,60,0.18)]'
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
            className={`font-display text-[clamp(1.5rem,5.5vh,3.5rem)] font-medium ${clock.frozen ? 'text-muted' : overtime ? 'text-ember' : ''}`}
          >
            {clockText(clock)}
          </span>
          {left !== null && (
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-rule-soft">
              <span className={`block h-1.5 ${overtime ? 'bg-ember' : 'bg-brass'}`} style={{ width: `${overtime ? 100 : left * 100}%` }} />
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
