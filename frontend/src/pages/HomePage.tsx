import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { api, errorCode } from '../api/client'
import { gameHub, getHub, onReconnected } from '../api/hub'
import { MAX_NAME_LENGTH, MAX_PLAYERS, type Commander, type GameSummary } from '../api/types'
import { CommanderPicker } from '../components/CommanderPicker'
import { Sheet } from '../components/Sheet'
import { Button, ErrorBanner, FieldLabel, Input, SectionRule, Spinner, useAction } from '../components/ui'
import { getLastCommander, getLastName, getSeat } from '../seats'

/** Live list of games, kept in sync through the hub. */
function useGameList() {
  const [games, setGames] = useState<GameSummary[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const apply = (list: GameSummary[]) => active && setGames(list)
    const watch = () =>
      gameHub
        .watchList()
        .then((list) => {
          apply(list)
          setError(null)
        })
        .catch((e) => active && setError(errorCode(e)))

    let cleanupHub = () => {}
    getHub()
      .then((hub) => {
        if (!active) return
        hub.on('ListChanged', apply)
        cleanupHub = () => hub.off('ListChanged', apply)
        return watch()
      })
      .catch((e) => active && setError(errorCode(e)))
    const offReconnect = onReconnected(() => void watch())

    return () => {
      active = false
      cleanupHub()
      offReconnect()
    }
  }, [])

  return { games, error }
}

export function HomePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { games, error: listError } = useGameList()
  const [target, setTarget] = useState<GameSummary | null>(null)
  const [name, setName] = useState('')
  const [commander, setCommander] = useState<Commander | null>(null)
  const { busy, error, setError, run } = useAction()

  const openJoin = (game: GameSummary) => {
    setError(null)
    setName(getLastName())
    // Reclaiming keeps the seat's commander unless the player picks a new one.
    setCommander(game.status === 'InProgress' ? null : getLastCommander())
    setTarget(game)
  }

  const trimmed = name.trim()
  const validName = trimmed.length >= 1 && trimmed.length <= MAX_NAME_LENGTH

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!target || !validName) return
    const id = target.id
    void run(async () => {
      let seat
      try {
        seat = await api.joinGame(id, trimmed, commander)
      } catch (e) {
        if (errorCode(e) !== 'reclaim_needs_host') throw e
        navigate(`/parties/${id}`, { state: { reclaimRequest: trimmed } })
        return
      }
      const reclaimedName = seat.reclaimed ? seat.game.players.find((p) => p.playerId === seat.playerId)?.displayName : undefined
      navigate(`/parties/${id}`, { state: reclaimedName ? { reclaimedName } : undefined })
    })
  }

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-col gap-1.5">
        <span className="text-xs uppercase tracking-[0.22em] text-muted">{t('home.kicker')}</span>
        <h1 className="font-display text-[44px] leading-none font-black">
          {t('home.titleA')}
          <br />
          <span className="font-medium italic text-brass">{t('home.titleB')}</span>
        </h1>
      </header>

      <Link
        to="/nouvelle"
        className="flex min-h-14 items-center justify-center rounded bg-brass text-[17px] font-semibold text-ink active:scale-[0.98]"
      >
        {t('home.newGame')}
      </Link>

      <ErrorBanner code={listError} />

      <section className="flex flex-col gap-2">
        <SectionRule>{t('home.inProgress')}</SectionRule>
        {games === null ? (
          listError ? null : <Spinner />
        ) : games.length === 0 ? (
          <p className="py-4 text-center italic text-muted">{t('home.noGames')}</p>
        ) : (
          <ul className="flex flex-col">
            {games.map((g) => {
              const hasSeat = getSeat(g.id) !== null
              const open = g.status === 'Lobby' || g.status === 'InProgress'
              return (
                <li key={g.id} className="flex flex-col gap-2.5 border-b border-dotted border-rule-soft py-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="min-w-0 truncate font-display text-[21px]">{t('home.gameOf', { name: g.hostName })}</span>
                    <span className="shrink-0 text-sm italic text-muted">
                      {g.status === 'Lobby'
                        ? t('home.lobbyStatus', { count: g.playerCount, max: MAX_PLAYERS })
                        : `${t(`home.status.${g.status}`).toLowerCase()} · ${t('home.playersCount', { count: g.playerCount, max: MAX_PLAYERS })}`}
                    </span>
                  </div>
                  <span className="text-sm text-parchment-2">{t('home.life', { life: g.startingLife })}</span>
                  {hasSeat ? (
                    <Button variant="secondary" className="border-brass text-brass" onClick={() => navigate(`/parties/${g.id}`)}>
                      {t('home.resume')}
                    </Button>
                  ) : open ? (
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        className={`flex-1 ${g.status === 'Lobby' ? 'border-brass text-brass' : ''}`}
                        onClick={() => openJoin(g)}
                      >
                        {g.status === 'Lobby' ? t('home.join') : t('home.reclaimSeat')}
                      </Button>
                      <Button variant="secondary" onClick={() => navigate(`/parties/${g.id}?spectateur`)}>
                        {t('home.watch')}
                      </Button>
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <p className="mt-auto text-center text-sm italic text-muted">{t('home.screenHint')}</p>

      <Sheet open={target !== null} onClose={() => setTarget(null)} title={target ? t('home.gameOf', { name: target.hostName }) : ''}>
        <form className="flex flex-col gap-3" onSubmit={submit}>
          <ErrorBanner code={error} onClose={() => setError(null)} />
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="join-name">{t('home.yourName')}</FieldLabel>
            <Input id="join-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={MAX_NAME_LENGTH} autoComplete="nickname" autoFocus />
          </div>
          <CommanderPicker value={commander} onChange={setCommander} />
          <Button type="submit" size="lg" disabled={busy || !validName}>
            {target?.status === 'InProgress' ? t('home.reclaimSeat') : t('home.join')}
          </Button>
        </form>
      </Sheet>
    </div>
  )
}
