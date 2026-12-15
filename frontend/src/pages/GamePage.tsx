import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api, errorCode } from '../api/client'
import { gameHub } from '../api/hub'
import { GameBoard } from '../components/GameBoard'
import { GameLobby } from '../components/GameLobby'
import { NameSheet } from '../components/NameSheet'
import type { CounterActions } from '../components/PlayerDetails'
import { PlayerTile } from '../components/PlayerTile'
import { TurnBar } from '../components/TurnBar'
import { PlanarBar } from '../components/PlanarBar'
import { TreacheryRoster, useTreacheryHeadline } from '../components/TreacheryResult'
import { IconClose } from '../components/Icons'
import { Button, Card, ErrorBanner, Spinner } from '../components/ui'
import { useGame } from '../hooks/useGame'
import { usePendingDeltas, useRecentLifeChanges } from '../hooks/useOptimistic'
import type { GameState, IdentityState, ReclaimTicket, SeatDto } from '../api/types'
import { clearSeat, getReclaim, getSeat, saveReclaim, type Seat } from '../seats'

export function GamePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { id = '' } = useParams()
  const location = useLocation()
  const [params] = useSearchParams()
  const spectating = params.has('spectateur')
  const { game, error: watchError, connected } = useGame(id)
  const [seat, setSeat] = useState<Seat | null>(() => getSeat(id))
  const [sheetOpen, setSheetOpen] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const autoPrompted = useRef(false)
  const [notice, setNotice] = useState<string | null>(
    () => (location.state as { reclaimedName?: string } | null)?.reclaimedName ?? null,
  )
  const notFound = watchError === 'game_not_found'

  // Drop the one-shot navigation state so a reload does not show the notice again.
  useEffect(() => {
    if (location.state) navigate(location.pathname + location.search, { replace: true, state: null })
  }, [location.state, location.pathname, location.search, navigate])

  // The server no longer knows this game: forget the seat.
  useEffect(() => {
    if (notFound) clearSeat(id)
  }, [notFound, id])

  // Seat lost (reclaimed from another device): forget it and ask for the name again.
  const onError = useCallback(
    (e: unknown) => {
      const code = errorCode(e)
      if (code === 'invalid_seat') {
        clearSeat(id)
        setSeat(null)
        setSheetOpen(true)
        return
      }
      setActionError(code)
    },
    [id],
  )

  const ackSeq = (seat && game?.players.find((p) => p.playerId === seat.playerId)?.ackSeq) || 0
  const { apply, get } = usePendingDeltas(ackSeq, onError)
  const recent = useRecentLifeChanges(game)

  const me = (game && seat && game.players.find((p) => p.playerId === seat.playerId)) || null
  const status = game?.status

  // Lobby without a seat: ask for the name once (not when the visitor chose to watch).
  useEffect(() => {
    if (status === 'Lobby' && !seat && !spectating && !autoPrompted.current) {
      autoPrompted.current = true
      setSheetOpen(true)
    }
  }, [status, seat, spectating])

  // Taking back a hidden seat: ask the host, wait for the answer, then collect the seat.
  const [ticket, setTicketState] = useState<(ReclaimTicket & { name: string }) | null>(() => getReclaim(id))
  const setTicket = useCallback(
    (next: (ReclaimTicket & { name: string }) | null) => {
      saveReclaim(id, next)
      setTicketState(next)
    },
    [id],
  )
  const askHost = useCallback(
    (name: string) => {
      setSheetOpen(false)
      setActionError(null)
      api
        .requestReclaim(id, name)
        .then((tk) => setTicket({ ...tk, name }))
        .catch((e) => setActionError(errorCode(e)))
    },
    [id, setTicket],
  )
  const askedFromHome = useRef(false)
  useEffect(() => {
    const name = (location.state as { reclaimRequest?: string } | null)?.reclaimRequest
    if (name && !askedFromHome.current) {
      askedFromHome.current = true
      askHost(name)
    }
  }, [location.state, askHost])
  const pendingFor = game?.pendingReclaim?.playerId
  useEffect(() => {
    if (!ticket || pendingFor === ticket.playerId) return
    let live = true
    api
      .collectReclaim(id, ticket.requestToken, ticket.name)
      .then((s) => {
        if (!live) return
        setTicket(null)
        setSeat(getSeat(id))
        setNotice(s.game.players.find((p) => p.playerId === s.playerId)?.displayName ?? null)
      })
      .catch((e) => {
        if (!live) return
        const code = errorCode(e)
        if (code === 'reclaim_pending') return
        setTicket(null)
        setActionError(code)
      })
    return () => {
      live = false
    }
  }, [ticket, pendingFor, id, setTicket])

  // My Treachery identity: only my seat token can fetch it; the shared state never carries it while hidden.
  const [identity, setIdentity] = useState<IdentityState | null>(null)
  const dealt = !!game?.treachery && (status === 'InProgress' || status === 'Finished')
  const seatToken = seat?.seatToken
  useEffect(() => {
    if (!dealt || !seatToken) {
      setIdentity(null)
      return
    }
    let live = true
    gameHub
      .myIdentity(id, seatToken)
      .then((i) => live && setIdentity(i))
      .catch((e) => live && onError(e))
    return () => {
      live = false
    }
  }, [dealt, seatToken, id, onError])

  // Cancelled game: forget the seat and go home after a moment.
  useEffect(() => {
    if (status !== 'Cancelled') return
    clearSeat(id)
    const timer = window.setTimeout(() => navigate('/', { replace: true }), 3000)
    return () => window.clearTimeout(timer)
  }, [status, id, navigate])

  const run = async (action: (token: string) => Promise<unknown>) => {
    if (!seat) return
    setBusy(true)
    setActionError(null)
    try {
      await action(seat.seatToken)
    } catch (e) {
      onError(e)
    } finally {
      setBusy(false)
    }
  }

  const adjust = (key: string, delta: number, send: (token: string, seq: number) => Promise<unknown>) => {
    if (seat) apply(key, delta, (seq) => send(seat.seatToken, seq))
  }

  const actions: CounterActions = {
    adjustLife: (pid, d) => adjust(`life:${pid}`, d, (tk, seq) => gameHub.adjustLife(id, tk, pid, d, seq)),
    adjustPoison: (pid, d) => adjust(`poison:${pid}`, d, (tk, seq) => gameHub.adjustPoison(id, tk, pid, d, seq)),
    adjustCommander: (target, source, d) =>
      adjust(`cmd:${target}:${source}`, d, (tk, seq) => gameHub.adjustCommanderDamage(id, tk, target, source, d, seq)),
    pendingLife: (pid) => get(`life:${pid}`),
    pendingPoison: (pid) => get(`poison:${pid}`),
    pendingCommander: (target, source) => get(`cmd:${target}:${source}`),
  }

  const leave = () =>
    run(async (tk) => {
      await gameHub.leaveGame(id, tk)
      clearSeat(id)
      navigate('/', { replace: true })
    })

  let content
  if (notFound) {
    content = (
      <Card>
        <p className="text-lg">{t('errors.game_not_found')}</p>
      </Card>
    )
  } else if (!game) {
    content = watchError ? null : <Spinner />
  } else if (game.status === 'Cancelled') {
    content = (
      <Card>
        <p className="text-lg">{t('game.cancelled')}</p>
      </Card>
    )
  } else if (game.status === 'Finished' && game.treachery) {
    content = (
      <div className="flex flex-col gap-4">
        <TreacheryHeadline game={game} />
        <TreacheryRoster game={game} />
        <Button size="lg" onClick={() => navigate('/')}>
          {t('game.home')}
        </Button>
      </div>
    )
  } else if (game.status === 'Finished') {
    const winner = game.players.find((p) => p.playerId === game.winnerPlayerId)
    content = (
      <div className="flex flex-col gap-4">
        <h1 className="py-6 text-center font-display text-4xl font-black text-brass">
          {winner ? t('game.winner', { name: winner.displayName }) : t('game.finished')}
        </h1>
        <ul className="flex flex-col">
          {game.players.map((p) => (
            <li key={p.playerId}>
              <PlayerTile player={p} life={p.life} isHost={p.playerId === game.hostPlayerId} />
            </li>
          ))}
        </ul>
        <Button size="lg" onClick={() => navigate('/')}>
          {t('game.home')}
        </Button>
      </div>
    )
  } else if (game.status === 'Lobby') {
    content = (
      <>
        {!me && <p className="text-sm italic text-muted">{t('game.readOnly')}</p>}
        <GameLobby
          game={game}
          myId={me?.playerId ?? null}
          busy={busy}
          onStart={() => void run((tk) => gameHub.startGame(id, tk))}
          onCancel={() => void run((tk) => gameHub.cancelGame(id, tk))}
          onLeave={() => void leave()}
          onSwap={(a, b) => void run((tk) => gameHub.swapSeats(id, tk, a, b))}
          onSetFirst={(pid) => void run((tk) => gameHub.setFirstPlayer(id, tk, pid))}
          onDraw={() => void run((tk) => gameHub.drawFirstPlayer(id, tk))}
          onUpdateSettings={(settings) => void run((tk) => gameHub.updateSettings(id, tk, settings))}
        />
        {!me && <Button onClick={() => setSheetOpen(true)}>{t('home.join')}</Button>}
      </>
    )
  } else {
    content = (
      <>
        {!me && <p className="text-sm italic text-muted">{t('game.readOnly')}</p>}
        {ticket && (
          <Card>
            <p className="text-parchment-2" data-testid="reclaim-waiting">
              {t('treachery.reclaimWaiting')}
            </p>
            <Button variant="ghost" className="px-0" onClick={() => setTicket(null)}>
              {t('common.cancel')}
            </Button>
          </Card>
        )}
        {me && me.playerId === game.hostPlayerId && game.pendingReclaim && (
          <ReclaimRequestBanner
            name={game.players.find((p) => p.playerId === game.pendingReclaim!.playerId)?.displayName ?? '?'}
            busy={busy}
            onAnswer={(approve) => void run((tk) => gameHub.resolveReclaim(id, tk, approve))}
          />
        )}
        <TurnBar
          game={game}
          myId={me?.playerId ?? null}
          busy={busy}
          onEndTurn={() => game.turn && void run((tk) => gameHub.endTurn(id, tk, game.turn!.activePlayerId))}
          onCombat={() => void run((tk) => gameHub.toggleCombat(id, tk))}
          onPause={() => void run((tk) => gameHub.togglePause(id, tk))}
        />
        <PlanarBar
          game={game}
          myId={me?.playerId ?? null}
          busy={busy}
          onRoll={() => void run((tk) => gameHub.rollPlanarDie(id, tk))}
          onPlaneswalk={() => void run((tk) => gameHub.planeswalk(id, tk))}
        />
        <GameBoard
          game={game}
          me={me}
          actions={actions}
          recent={recent}
          busy={busy}
          identity={identity}
          onReveal={() => void run((tk) => gameHub.revealIdentity(id, tk))}
          onToggleConcede={() => me && void run((tk) => gameHub.toggleConcede(id, tk, me.playerId))}
          onCancelFinish={() => void run((tk) => gameHub.cancelPendingFinish(id, tk))}
          onFinish={() => void run((tk) => gameHub.finishGame(id, tk))}
        />
        {!me && !ticket && <Button variant={spectating ? 'ghost' : 'primary'} onClick={() => setSheetOpen(true)}>{t('game.reclaim')}</Button>}
      </>
    )
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col gap-5 px-5 pt-6 pb-6">
      {!connected && <p className="rounded-md border border-brass bg-ink-raised px-3 py-2 text-sm italic text-parchment-2">{t('game.reconnecting')}</p>}
      {notice && (
        <p className="flex items-center justify-between gap-2 rounded-md border border-rule bg-ink-raised px-3 py-2 text-sm text-parchment-2">
          <span>{t('game.reclaimed', { name: notice })}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label={t('game.close')} className="-m-2 p-2 text-muted">
            <IconClose width={16} height={16} />
          </button>
        </p>
      )}
      <ErrorBanner code={notFound ? null : watchError} />
      <ErrorBanner code={actionError} onClose={() => setActionError(null)} />
      {content}
      <Link to="/" className="flex min-h-11 items-center self-start text-muted">
        {t('game.home')}
      </Link>
      <NameSheet
        gameId={id}
        open={sheetOpen}
        reclaim={game?.status === 'InProgress'}
        onClose={() => setSheetOpen(false)}
        onNeedsHost={askHost}
        onSeated={(s: SeatDto) => {
          setSeat(getSeat(id))
          if (s.reclaimed) setNotice(s.game.players.find((p) => p.playerId === s.playerId)?.displayName ?? null)
          setSheetOpen(false)
        }}
      />
    </main>
  )
}

function TreacheryHeadline({ game }: { game: GameState }) {
  const head = useTreacheryHeadline(game)
  return (
    <div className="flex flex-col items-center gap-1 py-5 text-center" data-testid="treachery-finished">
      <h1 className="font-display text-4xl font-black" style={{ color: head.color }}>
        {head.title}
      </h1>
      {head.subtitle && <p className="font-display text-lg italic text-parchment-2">{head.subtitle}</p>}
    </div>
  )
}

/** Host only: someone asks to take back a hidden seat. */
function ReclaimRequestBanner({ name, busy, onAnswer }: { name: string; busy: boolean; onAnswer: (approve: boolean) => void }) {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col gap-3 rounded-md border border-brass bg-ink-raised p-4" data-testid="reclaim-request">
      <p className="text-parchment">{t('treachery.reclaimAsk', { name })}</p>
      <div className="flex gap-2">
        <Button className="flex-1" disabled={busy} onClick={() => onAnswer(true)}>
          {t('treachery.reclaimApprove')}
        </Button>
        <Button variant="secondary" className="flex-1" disabled={busy} onClick={() => onAnswer(false)}>
          {t('treachery.reclaimRefuse')}
        </Button>
      </div>
    </section>
  )
}
