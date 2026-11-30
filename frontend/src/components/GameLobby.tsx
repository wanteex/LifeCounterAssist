import { QRCodeSVG } from 'qrcode.react'
import { useTranslation } from 'react-i18next'
import { MAX_PLAYERS, type GameState } from '../api/types'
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

      <SeatTable game={game} editable={isHost} busy={busy} onSwap={onSwap} onSetFirst={onSetFirst} onDraw={onDraw} />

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
          <Button size="lg" onClick={onStart} disabled={busy || game.players.length < 2}>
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
