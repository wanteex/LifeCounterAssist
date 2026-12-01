import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { GameState } from '../api/types'
import { clockText, useTurnClock } from '../hooks/useTurnClock'
import { roman } from '../roman'
import { IconPause, IconPlay, IconSwords } from './Icons'
import { Button } from './ui'

/** Whose turn it is, the turn clock, and the turn buttons for the active player and the host. */
export function TurnBar({
  game,
  myId,
  busy,
  onEndTurn,
  onCombat,
  onPause,
}: {
  game: GameState
  myId: string | null
  busy: boolean
  onEndTurn: () => void
  onCombat: () => void
  onPause: () => void
}) {
  const { t } = useTranslation()
  const clock = useTurnClock(game)
  const turn = game.turn
  const mine = !!myId && turn?.activePlayerId === myId
  const overtime = !!clock?.overtime
  useOvertimeBeep(mine && overtime)

  if (!turn || !clock || game.status !== 'InProgress') return null
  const active = game.players.find((p) => p.playerId === turn.activePlayerId)
  const isHost = !!myId && myId === game.hostPlayerId
  const canAct = mine || isHost
  const blitz = game.mode === 'Blitz'
  const state = turn.skipAt ? t('turn.skipping') : turn.paused ? t('turn.paused') : turn.combat ? t('turn.inCombat') : null
  const late = overtime && !clock.frozen
  const left = clock.remainingMs !== null && turn.limitSeconds ? Math.max(0, Math.min(1, clock.remainingMs / (turn.limitSeconds * 1000))) : null

  return (
    <section
      role="status"
      className={`relative flex flex-col gap-3 rounded-md px-4 py-4 ${
        overtime ? (mine ? 'border-2 border-ember bg-ember/20' : 'border border-ember bg-ink-raised') : mine ? 'border border-brass bg-ink-raised' : 'border border-rule bg-ink-raised'
      }`}
    >
      {/* Only the frame pulses while the overtime runs: the buttons stay readable. */}
      {late && <span aria-hidden className="pointer-events-none absolute -inset-px animate-pulse rounded-md shadow-[0_0_0_4px_rgba(208,87,60,0.55)]" />}
      {overtime && (
        <p
          data-testid="times-up"
          className={`rounded bg-ember text-center font-display font-black uppercase text-ink ${mine ? 'py-2 text-[30px] tracking-wide' : 'py-1 text-base tracking-[0.14em]'}`}
        >
          {t('turn.timeUp')}
        </p>
      )}
      <div className="flex items-baseline justify-between gap-2">
        <span className={`truncate font-display text-[22px] font-bold ${mine ? 'text-brass' : ''}`}>
          {mine ? t('game.yourTurnName', { name: active?.displayName ?? '' }) : t('turn.of', { name: active?.displayName ?? '' })}
        </span>
        <span className="shrink-0 text-xs uppercase tracking-[0.14em] text-muted">{t('turn.round', { n: roman(turn.round) })}</span>
      </div>
      <div className="flex items-center gap-3.5">
        <span className={`font-display text-[54px] leading-none font-medium ${clock.frozen ? 'text-muted' : late ? 'text-ember' : ''}`}>
          {clockText(clock)}
        </span>
        {left !== null ? (
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-rule-soft">
            <div className={`h-1 ${late ? 'bg-ember' : 'bg-brass'}`} style={{ width: `${late ? 100 : left * 100}%` }} />
          </div>
        ) : (
          <span className="flex-1" />
        )}
      </div>
      {(state || turn.penaltySeconds > 0) && (
        <p className="text-sm italic text-parchment-2">
          {state}
          {turn.penaltySeconds > 0 && <span className="ml-2 font-bold not-italic text-ember">{t('turn.penalty', { n: turn.penaltySeconds })}</span>}
        </p>
      )}
      {canAct && (
        <div className="flex gap-2">
          <Button className="min-h-12 flex-1" disabled={busy} onClick={onEndTurn}>
            {t('turn.end')}
          </Button>
          {blitz && (
            <Button variant="secondary" className="flex min-h-12 items-center gap-2" disabled={busy} onClick={onCombat}>
              <IconSwords />
              {turn.combat ? t('turn.endCombat') : t('turn.combat')}
            </Button>
          )}
          {blitz && isHost && (
            <Button
              variant="secondary"
              className="flex min-h-12 items-center"
              disabled={busy}
              onClick={onPause}
              aria-label={turn.paused ? t('turn.resume') : t('turn.pause')}
            >
              {turn.paused ? <IconPlay /> : <IconPause />}
            </Button>
          )}
        </div>
      )}
    </section>
  )
}

/** Short beep when the active player's time runs out (best effort: browsers may block audio). */
function useOvertimeBeep(on: boolean) {
  const was = useRef(on)
  useEffect(() => {
    if (on && !was.current) {
      try {
        const ctx = new AudioContext()
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.frequency.value = 880
        gain.gain.value = 0.2
        osc.connect(gain).connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + 0.3)
        osc.onended = () => void ctx.close()
        // Phones that support it (Android) buzz too; iOS ignores it.
        navigator.vibrate?.([300, 150, 300])
      } catch {
        // Audio unavailable: the red pulse still shows.
      }
    }
    was.current = on
  }, [on])
}
