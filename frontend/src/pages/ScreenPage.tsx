import { QRCodeSVG } from 'qrcode.react'
import { useTranslation } from 'react-i18next'
import type { GameState } from '../api/types'
import { ScreenBoard } from '../components/ScreenBoard'
import { TreacheryRoster, useTreacheryHeadline } from '../components/TreacheryResult'
import { useScreenFeed } from '../hooks/useScreenFeed'
import { unlockAudio, useAudioUnlocked } from '../turnAlert'

function Qr({ className, url = window.location.origin }: { className: string; url?: string }) {
  return (
    <div className={`aspect-square rounded bg-parchment ${className}`}>
      <QRCodeSVG value={url} bgColor="#EFE6D6" fgColor="#17130F" className="h-full w-full" />
    </div>
  )
}

/** Small corner QR code opening the running game in spectator mode. */
function WatchQr({ gameId }: { gameId: string }) {
  const { t } = useTranslation()
  const url = `${window.location.origin}/parties/${encodeURIComponent(gameId)}?spectateur`
  return (
    <div className="fixed right-3 bottom-3 z-10 flex flex-col items-center gap-1 rounded-md border border-rule-soft bg-ink/90 p-2">
      <Qr className="h-[14vh] p-1.5" url={url} />
      <span className="text-[clamp(0.75rem,1.8vh,1.25rem)] italic text-parchment-2">{t('screen.watch')}</span>
    </div>
  )
}

/** Unattended room display: QR code at rest, lobby, live board, winner. */
export function ScreenPage() {
  const { t } = useTranslation()
  const { game, connected } = useScreenFeed()
  const audioOn = useAudioUnlocked()

  return (
    <main className="h-dvh overflow-hidden bg-ink text-parchment">
      {!connected && (
        <p className="fixed top-2 left-1/2 z-10 -translate-x-1/2 rounded-md border border-brass bg-ink-raised px-4 py-1 text-sm italic text-parchment-2">
          {t('game.reconnecting')}
        </p>
      )}
      {/* Browsers keep the room screen silent until someone touches it once. */}
      {!audioOn && (
        <button
          type="button"
          data-testid="screen-sound"
          onClick={unlockAudio}
          className="fixed top-3 left-3 z-20 flex min-h-11 items-center gap-2 rounded-md border border-brass bg-ink-raised px-3 text-sm text-parchment"
        >
          {t('screen.enableSound')}
        </button>
      )}
      {game === null || game.status === 'Cancelled' ? (
        <Idle />
      ) : game.status === 'Lobby' ? (
        <Lobby game={game} />
      ) : game.status === 'InProgress' ? (
        <>
          <ScreenBoard game={game} />
          <WatchQr gameId={game.id} />
        </>
      ) : (
        <Finished game={game} />
      )}
    </main>
  )
}

function Title({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full items-center gap-6 text-[clamp(1rem,2.6vh,1.6rem)] uppercase tracking-[0.2em] text-muted">
      <span aria-hidden className="h-px flex-1 bg-rule-soft" />
      {children}
      <span aria-hidden className="h-px flex-1 bg-rule-soft" />
    </div>
  )
}

function Idle() {
  const { t } = useTranslation()
  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 p-8">
      <Title>{t('home.kicker')}</Title>
      <Qr className="h-[55vh] p-4" />
      <p className="font-display text-[clamp(2rem,6vh,4rem)] font-black">
        {t('home.titleA')} <span className="font-medium italic text-brass">{t('home.titleB')}</span>
      </p>
      <p className="text-[clamp(1rem,3vh,2rem)] italic text-parchment-2">{t('screen.scan')}</p>
    </div>
  )
}

function Lobby({ game }: { game: GameState }) {
  const { t } = useTranslation()
  const host = game.players.find((p) => p.playerId === game.hostPlayerId)
  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-10 p-8">
      <Title>{t('screen.lobbyOf', { name: host?.displayName ?? '', life: game.startingLife })}</Title>
      <ul className="flex flex-wrap justify-center gap-x-14 gap-y-4 font-display text-[clamp(2.5rem,9vh,7rem)] font-black">
        {game.players.map((p) => (
          <li key={p.playerId}>{p.displayName}</li>
        ))}
      </ul>
      <p className="text-[clamp(1rem,3vh,2rem)] italic text-parchment-2">{t('game.onlyHostStarts')}</p>
      <Qr className="absolute right-8 bottom-8 h-[25vh] p-3" />
    </div>
  )
}

function TreacheryFinished({ game }: { game: GameState }) {
  const { t } = useTranslation()
  const head = useTreacheryHeadline(game)
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 p-8 text-center" data-testid="treachery-finished">
      <Title>{t('screen.finished')}</Title>
      <p className="max-w-full font-display text-[clamp(3rem,13vh,9rem)] leading-tight font-black break-words" style={{ color: head.color }}>
        {head.title}
      </p>
      {head.subtitle && <p className="font-display text-[clamp(1.3rem,4vh,3rem)] italic text-parchment-2">{head.subtitle}</p>}
      <div className="w-full">
        <TreacheryRoster game={game} large />
      </div>
    </div>
  )
}

function Finished({ game }: { game: GameState }) {
  const { t } = useTranslation()
  if (game.treachery) return <TreacheryFinished game={game} />
  const winner = game.players.find((p) => p.playerId === game.winnerPlayerId)
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 p-8 text-center">
      <Title>{t('screen.finished')}</Title>
      {winner && (
        <>
          <p className="max-w-full font-display text-[clamp(4rem,20vh,14rem)] leading-tight font-black break-words text-brass">{winner.displayName}</p>
          <p className="font-display text-[clamp(1.5rem,5vh,3.5rem)] italic text-parchment-2">{t('game.winner', { name: '' }).trim()}</p>
        </>
      )}
    </div>
  )
}
