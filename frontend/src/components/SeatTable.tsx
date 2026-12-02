import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { GameState, PlayerState } from '../api/types'
import { roman } from '../roman'
import { IconClockwise, IconDice } from './Icons'
import { tableLayout } from './ScreenBoard'

/** Players in play order, starting with `firstId` (seat order when unknown). */
export function seatsFrom<T extends { playerId: string }>(players: T[], firstId?: string | null): T[] {
  const i = players.findIndex((p) => p.playerId === firstId)
  return i <= 0 ? players : [...players.slice(i), ...players.slice(0, i)]
}

/**
 * The table seen from above, seats laid out like the room screen tiles. The host swaps two players by
 * tapping one then the other, and picks or draws who starts; everyone else sees it read-only.
 */
export function SeatTable({
  game,
  editable,
  busy,
  showFirstPlayer = true,
  onSwap,
  onSetFirst,
  onDraw,
}: {
  game: GameState
  editable: boolean
  busy: boolean
  /** False in Treachery: the Leader plays first. */
  showFirstPlayer?: boolean
  onSwap: (a: string, b: string) => void
  onSetFirst: (playerId: string) => void
  onDraw: () => void
}) {
  const { t } = useTranslation()
  const [selected, setSelected] = useState<string | null>(null)
  const players = game.players
  const firstId = players.find((p) => p.playerId === game.firstPlayerId)?.playerId ?? players[0]?.playerId
  const { cols, rows, cells } = tableLayout(players.length)
  const selectedPlayer = players.find((p) => p.playerId === selected)

  const tap = (p: PlayerState) => {
    if (!editable || busy) return
    if (selected === null) setSelected(p.playerId)
    else if (selected === p.playerId) setSelected(null)
    else {
      onSwap(selected, p.playerId)
      setSelected(null)
    }
  }

  const row = (r: number) =>
    Array.from({ length: cols }, (_, c) => {
      const i = cells.findIndex((cell) => cell.row === r && cell.col === c + 1)
      if (i < 0) return <div key={`empty-${r}-${c}`} className="min-w-0 flex-1" />
      const p = players[i]
      const isSelected = selected === p.playerId
      const isTarget = selected !== null && !isSelected
      const accent = isSelected ? 'text-ink' : 'text-brass'
      const label = (
        <>
          <span className={`font-display text-[13px] italic ${accent}`}>
            {roman(i + 1)}
            {showFirstPlayer && p.playerId === firstId ? ` · ${t('game.starts')}` : ''}
          </span>
          <span className={`max-w-full truncate px-1 font-display text-[19px] ${isSelected ? 'font-bold' : ''}`}>{p.displayName}</span>
          {p.playerId === game.hostPlayerId && <span className={`text-[11px] italic ${accent}`}>{t('game.host')}</span>}
        </>
      )
      const cls = `flex min-h-[72px] min-w-0 flex-1 flex-col items-center justify-center rounded px-0.5 ${
        isSelected ? 'bg-brass text-ink' : isTarget ? 'border border-dashed border-brass bg-ink-active' : 'border border-rule bg-ink-raised'
      }`
      return editable ? (
        <button
          key={p.playerId}
          type="button"
          aria-pressed={isSelected}
          aria-label={`${t('game.seat', { n: roman(i + 1) })}, ${p.displayName}`}
          disabled={busy}
          onClick={() => tap(p)}
          className={cls}
        >
          {label}
        </button>
      ) : (
        <div key={p.playerId} className={cls}>
          {label}
        </div>
      )
    })

  const order = seatsFrom(players, firstId).map((p) => p.displayName)

  return (
    <section className="flex flex-col gap-4">
      {editable && (
        <p className="text-sm text-parchment-2" aria-live="polite">
          {selectedPlayer ? t('game.placeSelected', { name: selectedPlayer.displayName }) : t('game.placeHint')}
        </p>
      )}

      <div className="flex flex-col gap-2.5">
        <div className="flex gap-2">{row(1)}</div>
        <div className="flex h-[110px] flex-col items-center justify-center gap-1.5 rounded-[55px] border-[6px] border-felt-rim bg-felt text-felt-text shadow-[inset_0_0_30px_rgba(0,0,0,0.45)]">
          <IconClockwise width={30} height={30} />
          <span className="text-xs uppercase tracking-[0.18em]">{t('game.direction')}</span>
        </div>
        {rows > 1 && <div className="flex gap-2">{row(2)}</div>}
      </div>

      {showFirstPlayer && (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs uppercase tracking-[0.18em] text-muted">{t('game.whoStarts')}</span>
          {editable && (
            <button
              type="button"
              disabled={busy}
              onClick={onDraw}
              className="flex min-h-11 items-center gap-2 rounded border border-rule px-3 text-sm disabled:opacity-50"
            >
              <IconDice />
              {t('game.draw')}
            </button>
          )}
        </div>
        {editable && (
          <div className="flex flex-wrap gap-1.5">
            {players.map((p) => {
              const on = p.playerId === firstId
              return (
                <button
                  key={p.playerId}
                  type="button"
                  aria-pressed={on}
                  disabled={busy}
                  onClick={() => onSetFirst(p.playerId)}
                  className={`min-h-11 rounded-full px-3.5 font-display text-base ${on ? 'bg-brass font-bold text-ink' : 'border border-rule'}`}
                >
                  {p.displayName}
                </button>
              )
            })}
          </div>
        )}
        <p className="text-sm text-parchment-2">
          {t('game.order', { order: '' })}
          <span className="font-display text-parchment">{order.join(' → ')} → …</span>
        </p>
      </div>
      )}
    </section>
  )
}
