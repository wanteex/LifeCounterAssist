import { useTranslation } from 'react-i18next'
import type { GameState } from '../api/types'
import { clockText, useTurnClock } from '../hooks/useTurnClock'
import { roman } from '../roman'
import { hurryStage, setSoundEnabled, useHurrySounds, useSoundEnabled } from '../turnAlert'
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
  // End-of-turn alert, on the active player's phone only.
  const stage = mine && game.mode === 'Blitz' && game.status === 'InProgress' ? hurryStage(clock, turn?.limitSeconds) : 'idle'
  const secondsLeft = clock?.remainingMs != null ? Math.ceil(clock.remainingMs / 1000) : null
  const soundOn = useSoundEnabled()
  useHurrySounds(stage, secondsLeft, soundOn, true)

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
      data-hurry={stage}
      className={`relative flex flex-col gap-3 rounded-md px-4 py-4 ${
        overtime
          ? mine
            ? 'border-2 border-ember bg-ember/20'
            : 'border border-ember bg-ink-raised'
          : stage === 'final'
            ? 'border-2 border-ember bg-ember/20'
            : stage === 'warn'
              ? 'border border-brass bg-ink-raised shadow-[0_0_0_3px_rgba(217,164,65,0.25)]'
              : mine
                ? 'border border-brass bg-ink-raised'
                : 'border border-rule bg-ink-raised'
      }`}
    >
      {/* The whole screen edge glows: gold while hurrying, beating red in the last seconds. */}
      {(stage === 'warn' || stage === 'final') && (
        <span
          aria-hidden
          data-testid="hurry-glow"
          className={`pointer-events-none fixed inset-0 z-30 ${
            stage === 'warn' ? 'lca-breathe shadow-[inset_0_0_40px_6px_rgba(217,164,65,0.35)]' : 'lca-beat shadow-[inset_0_0_60px_14px_rgba(208,87,60,0.65)]'
          }`}
          key={stage === 'final' ? secondsLeft ?? 0 : 'warn'}
        />
      )}
      {stage === 'warn' && (
        <p className="rounded border border-brass py-1 text-center font-display text-base font-black tracking-[0.08em] text-brass uppercase">
          {t('turn.hurry')}
        </p>
      )}
      {stage === 'final' && (
        <p className="rounded bg-ember py-1.5 text-center font-display text-[22px] font-black text-ink uppercase">
          {t('turn.lastSeconds', { n: secondsLeft })}
        </p>
      )}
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
        <span className="flex shrink-0 items-center gap-2">
          <span className="text-xs uppercase tracking-[0.14em] text-muted">{t('turn.round', { n: roman(turn.round) })}</span>
          {blitz && (
            <button
              type="button"
              aria-pressed={soundOn}
              aria-label={soundOn ? t('turn.soundOff') : t('turn.soundOn')}
              onClick={() => setSoundEnabled(!soundOn)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-rule-soft text-muted"
            >
              <SpeakerIcon on={soundOn} />
            </button>
          )}
        </span>
      </div>
      <div className="flex items-center gap-3.5">
        <span
          className={`font-display text-[54px] leading-none ${clock.frozen ? 'font-medium text-muted' : late || stage === 'final' ? 'font-black text-ember' : stage === 'warn' ? 'font-medium text-brass' : 'font-medium'}`}
        >
          {clockText(clock)}
        </span>
        {left !== null ? (
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-rule-soft">
            <div className={`h-1 ${late || stage === 'final' ? 'bg-ember' : 'bg-brass'}`} style={{ width: `${late ? 100 : left * 100}%` }} />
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

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      {on ? <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" /> : <path d="M16 9l5 6M21 9l-5 6" />}
    </svg>
  )
}
