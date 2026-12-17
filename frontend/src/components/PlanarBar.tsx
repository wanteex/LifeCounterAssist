import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { GameState, PlanarDieFace } from '../api/types'
import { useHeldPlanar } from '../hooks/useHeldPlanar'
import { cardName, cardText, planarCard } from '../planechase/cards'
import { PlaneCard } from './PlaneCard'
import { Sheet } from './Sheet'
import { Button } from './ui'

export const faceKey = (face: PlanarDieFace) =>
  face === 'Chaos' ? 'planechase.faceChaos' : face === 'Planeswalk' ? 'planechase.facePlaneswalk' : 'planechase.faceBlank'

/** Current plane and, for the active player and the host, the planar die and Planeswalk buttons. */
export function PlanarBar({
  game,
  myId,
  busy,
  onRoll,
  onPlaneswalk,
}: {
  game: GameState
  myId: string | null
  busy: boolean
  onRoll: () => void
  onPlaneswalk: () => void
}) {
  const { t, i18n } = useTranslation()
  const [reading, setReading] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const planar = game.planar
  const view = useHeldPlanar(planar)
  if (!planar || !view || game.status !== 'InProgress') return null

  const card = planarCard(view.cardId)
  const name = card ? cardName(card, i18n.language) : view.cardId
  const canAct = !!myId && (myId === game.turn?.activePlayerId || myId === game.hostPlayerId)
  const last = view.lastRoll
  const roller = last && game.players.find((p) => p.playerId === last.playerId)?.displayName

  return (
    <section className="flex flex-col gap-2.5 rounded border border-rule p-3" data-testid="planar-bar">
      <button type="button" onClick={() => setReading(true)} className="flex items-center gap-3 text-left" aria-label={t('planechase.tapToRead')}>
        <span className="w-[42%] shrink-0">
          <PlaneCard id={view.cardId} alt={name} />
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="font-display text-[17px] leading-tight font-bold">{name}</span>
          <span className="text-xs italic text-muted">{t('planechase.tapToRead')}</span>
        </span>
      </button>
      {view.rolling ? (
        <p className="animate-pulse text-sm text-parchment-2" data-testid="planar-last-roll">
          🎲 {t('planechase.rolling')}
        </p>
      ) : (
        last && (
          <p className="text-sm text-parchment-2" data-testid="planar-last-roll">
            🎲 <span className="font-semibold">{t(faceKey(last.face))}</span> · {t('planechase.rolledBy', { name: roller ?? '?' })}
          </p>
        )
      )}
      {canAct &&
        (confirming ? (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              disabled={busy}
              onClick={() => {
                setConfirming(false)
                onPlaneswalk()
              }}
            >
              {t('planechase.confirm')}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-[3fr_2fr] gap-2">
            <Button size="lg" disabled={busy} onClick={onRoll} data-testid="planar-roll">
              <span className="block">🎲 {t('planechase.roll')}</span>
              <span className="block text-xs font-normal">{t('planechase.cost', { n: planar.rollsThisTurn })}</span>
            </Button>
            <Button size="lg" variant="ghost" disabled={busy} onClick={() => setConfirming(true)}>
              {t('planechase.planeswalk')}
            </Button>
          </div>
        ))}
      {confirming && <p className="text-sm italic text-muted">{t('planechase.planeswalkConfirm')}</p>}
      <Sheet open={reading} onClose={() => setReading(false)} title={name}>
        <div className="flex flex-col gap-3">
          <PlaneCard id={view.cardId} alt={name} />
          {card && (
            <>
              <p className="text-sm uppercase tracking-wider text-muted">{card.type === 'phenomenon' ? t('planechase.phenomenon') : card.subtype}</p>
              <p className="whitespace-pre-line text-parchment">{cardText(card, i18n.language)}</p>
            </>
          )}
        </div>
      </Sheet>
    </section>
  )
}
