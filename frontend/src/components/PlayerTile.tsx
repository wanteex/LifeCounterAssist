import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { PlayerState } from '../api/types'
import { IconDrop } from './Icons'

/** One player in a dotted list: name, host and out marks, poison, recent change, life. */
export function PlayerTile({
  player,
  life,
  recent,
  isHost,
  tag,
  onClick,
}: {
  player: PlayerState
  life: number
  recent?: number
  isHost?: boolean
  /** Extra line under the name (Treachery role). */
  tag?: ReactNode
  onClick?: () => void
}) {
  const { t } = useTranslation()
  const out = player.isEliminated || player.conceded
  const body = (
    <>
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="flex min-w-0 items-baseline gap-2">
          <span className={`truncate font-display text-xl ${out ? 'line-through' : ''}`}>{player.displayName}</span>
          {isHost && <span className="shrink-0 text-xs italic text-brass">{t('game.host')}</span>}
          {out && <span className="shrink-0 text-xs italic">{player.conceded ? t('game.conceded') : t('game.eliminated')}</span>}
        </span>
        {tag}
      </span>
      {player.poison > 0 && (
        <span className="flex items-center gap-1 text-sm text-parchment-2">
          <IconDrop width={14} height={14} />
          {player.poison}
        </span>
      )}
      {recent ? <span className={`font-display text-sm ${recent > 0 ? 'text-parchment' : 'text-ember'}`}>{recent > 0 ? `+${recent}` : recent}</span> : null}
      <span className="w-14 text-right font-display text-3xl font-bold">{life}</span>
    </>
  )
  const cls = `flex min-h-[58px] w-full items-center gap-3 border-b border-dotted border-rule-soft px-1 ${out ? 'text-muted' : 'text-parchment'}`
  return onClick ? (
    <button type="button" onClick={onClick} className={`${cls} active:bg-ink-raised`}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  )
}
