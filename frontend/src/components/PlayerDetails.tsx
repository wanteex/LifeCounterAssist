import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { GameState, PlayerState } from '../api/types'
import { HoldButton } from './HoldButton'
import { Sheet } from './Sheet'
import { SectionRule } from './ui'

export interface CounterActions {
  adjustLife: (playerId: string, delta: number) => void
  adjustPoison: (playerId: string, delta: number) => void
  adjustCommander: (targetId: string, sourceId: string, delta: number) => void
  /** Pending (optimistic) deltas, keyed like the actions. */
  pendingLife: (playerId: string) => number
  pendingPoison: (playerId: string) => number
  pendingCommander: (targetId: string, sourceId: string) => number
}

export const LETHAL_POISON = 10
export const LETHAL_COMMANDER = 21

/** Brass when getting close to a lethal threshold, ember once it is reached. */
export function alertClass(value: number, warnAt: number, max: number) {
  return value >= max ? 'text-ember' : value >= warnAt ? 'text-brass' : ''
}

/** Highest commander damage a player has received, pending taps included. */
export function maxCommanderDamage(game: GameState, player: PlayerState, actions: CounterActions) {
  return Math.max(
    0,
    ...game.players
      .filter((p) => p.playerId !== player.playerId)
      .map((s) => (player.commanderDamage[s.playerId] ?? 0) + actions.pendingCommander(player.playerId, s.playerId)),
  )
}

const roundBtn = 'flex h-12 w-12 items-center justify-center rounded-full border border-rule text-2xl active:bg-ink-active'

function CounterRow({
  label,
  sub,
  value,
  valueClass = '',
  small = 1,
  big = 1,
  onStep,
  last = false,
}: {
  label: ReactNode
  sub?: ReactNode
  value: number
  valueClass?: string
  small?: number
  big?: number
  onStep: (d: number) => void
  last?: boolean
}) {
  const name = typeof label === 'string' ? label : ''
  return (
    <div className={`flex min-h-16 items-center justify-between gap-3 ${last ? '' : 'border-b border-dotted border-rule-soft'}`}>
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-display text-[19px]">{label}</span>
        {sub && <span className="truncate text-xs italic text-muted">{sub}</span>}
      </span>
      <div className="flex shrink-0 items-center gap-3.5">
        <HoldButton small={-small} big={-big} onStep={onStep} className={roundBtn} aria-label={`${name} −`}>
          −
        </HoldButton>
        <span className={`w-10 text-center font-display text-[34px] font-black ${valueClass}`}>{value}</span>
        <HoldButton small={small} big={big} onStep={onStep} className={roundBtn} aria-label={`${name} +`}>
          +
        </HoldButton>
      </div>
    </div>
  )
}

/**
 * Poison and received commander damage of one player, in a bottom sheet. `withLife` adds the life row,
 * for the host correcting someone else.
 */
export function CountersSheet({
  game,
  player,
  actions,
  withLife = false,
  onClose,
}: {
  game: GameState
  player: PlayerState | null
  actions: CounterActions
  withLife?: boolean
  onClose: () => void
}) {
  const { t } = useTranslation()
  const id = player?.playerId ?? ''
  const life = player ? player.life + actions.pendingLife(id) : 0
  const poison = player ? player.poison + actions.pendingPoison(id) : 0
  const sources = player ? game.players.filter((p) => p.playerId !== id) : []
  return (
    <Sheet
      open={player !== null}
      onClose={onClose}
      title={
        player && (
          <>
            {player.displayName} · <span className="font-black">{life}</span> {t('game.life')}
          </>
        )
      }
    >
      {player && (
        <div className="flex flex-col">
          {withLife && <CounterRow label={t('game.lifeLabel')} value={life} small={1} big={10} onStep={(d) => actions.adjustLife(id, d)} />}
          <CounterRow
            label={t('game.poison')}
            sub={t('game.ofMax', { max: LETHAL_POISON })}
            value={poison}
            valueClass={alertClass(poison, 7, LETHAL_POISON)}
            onStep={(d) => actions.adjustPoison(id, d)}
            last
          />
          <SectionRule className="pt-4 pb-1">{t('game.commanderDamage')}</SectionRule>
          {sources.map((source, i) => {
            const value = (player.commanderDamage[source.playerId] ?? 0) + actions.pendingCommander(id, source.playerId)
            return (
              <CounterRow
                key={source.playerId}
                label={t('game.from', { name: source.displayName })}
                sub={[source.commander?.name, `${value} ${t('game.ofMax', { max: LETHAL_COMMANDER })}`].filter(Boolean).join(' · ')}
                value={value}
                valueClass={alertClass(value, 15, LETHAL_COMMANDER)}
                onStep={(d) => actions.adjustCommander(id, source.playerId, d)}
                last={i === sources.length - 1}
              />
            )
          })}
          <p className="mt-2.5 text-sm italic text-muted">{t('game.cmdAlsoLife')}</p>
        </div>
      )}
    </Sheet>
  )
}
