import { QRCodeSVG } from 'qrcode.react'
import { useTranslation } from 'react-i18next'
import { MAX_PLAYERS, TREACHERY_MIN_PLAYERS, type GameSettings, type GameState } from '../api/types'
import { distribution, ROLE_COLOR, ROLES } from '../treachery/roles'
import { GameSettingsForm, settingsOf } from './GameSettingsForm'
import { SeatTable } from './SeatTable'
import { Button } from './ui'

/** Live lobby: the table (host places players and picks who starts), invite QR, start/cancel or leave. */
export function GameLobby({
  game,
  myId,
  busy,
  onStart,
  onCancel,
  onLeave,
  onSwap,
  onSetFirst,
  onDraw,
  onUpdateSettings,
}: {
  game: GameState
  myId: string | null
  busy: boolean
  onStart: () => void
  onCancel: () => void
  onLeave: () => void
  onSwap: (a: string, b: string) => void
  onSetFirst: (playerId: string) => void
  onDraw: () => void
  onUpdateSettings: (settings: GameSettings) => void
}) {
  const { t } = useTranslation()
  const isHost = myId !== null && myId === game.hostPlayerId
  const mode = game.mode === 'Blitz' ? `Blitz ${game.blitz?.baseSeconds ?? 30} s` : t('create.modeNormal')
  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-baseline justify-between gap-3">
        <h1 className="font-display text-3xl font-black">{t('game.lobby')}</h1>
        <span className="text-right text-sm italic text-muted">
          {t('game.lobbyInfo', { count: game.players.length, max: MAX_PLAYERS, life: game.startingLife, mode })}
        </span>
      </header>

      {game.treachery && <TreacheryInfo game={game} />}

      <SeatTable
        game={game}
        editable={isHost}
        busy={busy}
        showFirstPlayer={!game.treachery}
        onSwap={onSwap}
        onSetFirst={onSetFirst}
        onDraw={onDraw}
      />

      {isHost && (
        <details className="rounded-md border border-rule-soft bg-ink-raised px-4 py-3" open>
          <summary className="cursor-pointer text-xs uppercase tracking-[0.18em] text-muted">{t('game.settings')}</summary>
          <div className="pt-4">
            <GameSettingsForm value={settingsOf(game)} onChange={onUpdateSettings} disabled={busy} />
          </div>
        </details>
      )}

      {myId !== null && (
        // Invite link: before the start it asks for a name and seats the newcomer.
        <div className="flex items-center gap-4 rounded-md border border-rule-soft bg-ink-raised p-3">
          <div className="w-24 shrink-0 rounded-sm bg-parchment p-1.5">
            <QRCodeSVG
              value={`${window.location.origin}/parties/${encodeURIComponent(game.id)}`}
              bgColor="#EFE6D6"
              fgColor="#17130F"
              className="h-auto w-full"
            />
          </div>
          <p className="text-[15px] italic text-parchment-2">{t('game.invite')}</p>
        </div>
      )}

      {isHost ? (
        <div className="flex flex-col gap-1">
          <Button size="lg" onClick={onStart} disabled={busy || game.players.length < (game.treachery ? TREACHERY_MIN_PLAYERS : 2)}>
            {t('game.startGame')}
          </Button>
          <Button variant="ghost" onClick={onCancel} disabled={busy}>
            {t('game.cancelGame')}
          </Button>
        </div>
      ) : myId !== null ? (
        <div className="flex flex-col gap-2">
          <p className="text-center text-sm italic text-muted">{t('game.onlyHostStarts')}</p>
          <Button variant="secondary" onClick={onLeave} disabled={busy}>
            {t('game.leave')}
          </Button>
        </div>
      ) : null}
    </div>
  )
}

/** Treachery block of the lobby: powers or not, and the role distribution for the current table. */
function TreacheryInfo({ game }: { game: GameState }) {
  const { t } = useTranslation()
  const count = game.players.length
  const roles = distribution(count)
  return (
    <section className="flex flex-col gap-2.5 rounded-md border border-rule bg-ink-raised px-4 py-3.5" data-testid="treachery-info">
      <span className="text-xs uppercase tracking-[0.18em] text-brass">
        {t(game.treachery?.withPowers ? 'treachery.withPowers' : 'treachery.withoutPowers')}
      </span>
      {count < TREACHERY_MIN_PLAYERS ? (
        <p className="text-sm italic text-parchment-2">{t('treachery.needPlayers', { min: TREACHERY_MIN_PLAYERS })}</p>
      ) : (
        <div className="flex flex-wrap gap-2 font-display">
          {ROLES.filter((r) => roles[r] > 0).map((r) => (
            <span
              key={r}
              className="rounded-full border px-2.5 py-1"
              style={r === 'Leader' ? { borderColor: ROLE_COLOR.Leader, color: ROLE_COLOR.Leader } : { borderColor: 'var(--color-rule)' }}
            >
              {t(`treachery.count.${r}`, { count: roles[r] })}
            </span>
          ))}
        </div>
      )}
      <span className="text-sm italic text-muted">{t('treachery.lobbyHint')}</span>
    </section>
  )
}
