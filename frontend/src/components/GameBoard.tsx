import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { GameState, IdentityState, PlayerState } from '../api/types'
import { CommanderBackdrop } from './CommanderBackdrop'
import { FinishCountdown } from './FinishCountdown'
import { IdentityPeek, IdentityTag } from './IdentityPeek'
import { HoldButton } from './HoldButton'
import { IconChevronRight } from './Icons'
import { CountersSheet, maxCommanderDamage, type CounterActions } from './PlayerDetails'
import { PlayerTile } from './PlayerTile'
import { Button, SectionRule } from './ui'

const bigBtn = 'relative flex h-[68px] shrink-0 w-[68px] items-center justify-center rounded-full border border-rule bg-ink/40 text-[32px] active:bg-ink-active'

/** In-progress board: my life in large over my commander art, my other counters in a sheet, the others below. */
export function GameBoard({
  game,
  me,
  actions,
  recent,
  busy,
  identity = null,
  onReveal = () => {},
  onToggleConcede,
  onCancelFinish,
  onFinish,
}: {
  game: GameState
  me: PlayerState | null
  actions: CounterActions
  recent: Record<string, number>
  busy: boolean
  /** My Treachery identity, fetched with my seat token. */
  identity?: IdentityState | null
  onReveal?: () => void
  onToggleConcede: () => void
  onCancelFinish: () => void
  onFinish: () => void
}) {
  const { t } = useTranslation()
  const [detailsId, setDetailsId] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [nope, setNope] = useState(false)
  const isHost = !!me && me.playerId === game.hostPlayerId
  const others = seatsAfter(game.players, me?.playerId)
  const details = game.players.find((p) => p.playerId === detailsId) ?? null

  return (
    <div className="flex flex-col gap-5">
      <FinishCountdown game={game} onCancel={me ? onCancelFinish : undefined} />

      {game.treachery && me && <IdentityPeek game={game} identity={identity} busy={busy} onReveal={onReveal} />}

      {me && <MyLife game={game} me={me} actions={actions} recent={recent[me.playerId]} busy={busy} onOpenCounters={() => setDetailsId(me.playerId)} />}

      <section className="flex flex-col">
        <SectionRule className="mb-1">{t('game.aroundTable')}</SectionRule>
        <ul className="flex flex-col">
          {others.map((p) => (
            <li key={p.playerId}>
              <PlayerTile
                player={p}
                life={p.life + actions.pendingLife(p.playerId)}
                recent={recent[p.playerId]}
                isHost={p.playerId === game.hostPlayerId}
                tag={game.treachery ? <IdentityTag identity={game.identities?.find((i) => i.playerId === p.playerId)} /> : undefined}
                onClick={isHost ? () => setDetailsId(p.playerId) : undefined}
              />
            </li>
          ))}
        </ul>
      </section>

      {me &&
        (confirming ? (
          <div className="flex flex-col gap-3 rounded-md border border-rule-soft bg-ink-raised p-4">
            <p className="text-parchment-2">{t('game.finishConfirm')}</p>
            <div className="flex gap-2">
              <Button variant="danger" className="flex-1" disabled={busy} onClick={onFinish}>
                {t('common.confirm')}
              </Button>
              <Button variant="secondary" className="flex-1" onClick={() => setConfirming(false)}>
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex justify-between">
            <Button variant="ghost" className="px-0" onClick={onToggleConcede} disabled={busy}>
              {me.conceded ? t('game.unconcede') : t('game.concede')}
            </Button>
            {/* Only the host can end the game; anyone else gets an answer instead. */}
            <Button variant="ghost" className="px-0" onClick={() => (isHost ? setConfirming(true) : setNope(true))}>
              {t('game.finish')}
            </Button>
          </div>
        ))}

      {nope && (
        <button
          type="button"
          aria-label={t('game.onlyHostFinishes')}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black"
          onClick={() => setNope(false)}
        >
          <img src="/nope.jpg" alt={t('game.onlyHostFinishes')} className="h-full w-full object-contain" />
        </button>
      )}

      <CountersSheet
        game={game}
        player={details}
        actions={actions}
        withLife={!!details && details.playerId !== me?.playerId}
        onClose={() => setDetailsId(null)}
      />
    </div>
  )
}

/** My life over my commander art, with the summary of my other counters. */
function MyLife({
  game,
  me,
  actions,
  recent,
  busy,
  onOpenCounters,
}: {
  game: GameState
  me: PlayerState
  actions: CounterActions
  /** Server-confirmed recent change; my unconfirmed taps are added on top. */
  recent?: number
  busy: boolean
  onOpenCounters: () => void
}) {
  const { t } = useTranslation()
  const out = me.isEliminated || me.conceded
  const step = (d: number) => actions.adjustLife(me.playerId, d)
  const pending = actions.pendingLife(me.playerId)
  const delta = (recent ?? 0) + pending
  return (
    <section className="relative -mx-5 flex flex-col items-center gap-2 overflow-hidden px-5 pt-5 pb-4">
      <CommanderBackdrop commander={me.commander} tone={out ? 'grey' : 'brown'} credit="text-[0.65rem]" />
      <div className="relative flex h-9 w-full items-center justify-between">
        <h2 className={`font-display text-2xl font-bold ${out ? 'line-through' : ''}`}>{me.displayName}</h2>
        {/* While my life just changed, the running +x / −x replaces the label: readable without looking at the room screen. */}
        {delta !== 0 && !out ? (
          <span
            data-testid="my-life-delta"
            aria-live="polite"
            className={`font-display text-3xl leading-8 font-black drop-shadow ${delta > 0 ? 'text-parchment' : 'text-ember'}`}
          >
            {delta > 0 ? `+${delta}` : `−${-delta}`}
          </span>
        ) : (
          <span className="text-xs uppercase tracking-[0.18em] text-parchment-2">
            {out ? (me.conceded ? t('game.conceded') : t('game.eliminated')) : t('game.lifeLabel')}
          </span>
        )}
      </div>
      <div className="relative flex w-full items-center justify-between">
        <HoldButton small={-1} big={-10} onStep={step} className={bigBtn} aria-label={`${t('game.lifeLabel')} −`}>
          −
        </HoldButton>
        <span className="font-display text-[clamp(96px,34vw,132px)] leading-[0.95] font-black">{me.life + pending}</span>
        <HoldButton small={1} big={10} onStep={step} className={bigBtn} aria-label={`${t('game.lifeLabel')} +`}>
          +
        </HoldButton>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={onOpenCounters}
        className="relative flex min-h-11 items-center gap-3 rounded border border-rule bg-ink/50 px-3.5 text-sm text-parchment-2"
      >
        {t('game.counters', { poison: me.poison + actions.pendingPoison(me.playerId), cmd: maxCommanderDamage(game, me, actions) })}
        <IconChevronRight width={16} height={16} />
      </button>
    </section>
  )
}

/** Other players in table order, starting with the seat after `myId` (everyone in seat order when not seated). */
export function seatsAfter<T extends { playerId: string }>(players: T[], myId?: string | null): T[] {
  const i = players.findIndex((p) => p.playerId === myId)
  return i < 0 ? players : [...players.slice(i + 1), ...players.slice(0, i)]
}
