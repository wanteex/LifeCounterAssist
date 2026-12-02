import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { GameState, IdentityState } from '../api/types'
import { cardById, type TreacheryCard } from '../treachery/cards'
import { ROLE_COLOR } from '../treachery/roles'
import { Button } from './ui'

/** Card name in the current language. */
export function cardName(card: TreacheryCard, lang: string) {
  return lang.startsWith('fr') ? card.fr.name : card.en.name
}

/** Role and card of an identity, in full; used once it may be seen. */
export function IdentityCard({ identity, showLink = false }: { identity: IdentityState; showLink?: boolean }) {
  const { t, i18n } = useTranslation()
  const card = cardById(identity.cardId)
  const fr = i18n.language.startsWith('fr')
  const color = ROLE_COLOR[identity.role]
  return (
    <div className="flex flex-col gap-3 rounded-xl border-2 bg-ink-raised p-4 shadow-[0_20px_50px_rgba(0,0,0,0.6)]" style={{ borderColor: color }} data-testid="identity-card">
      <span className="text-[13px] font-semibold uppercase tracking-[0.2em]" style={{ color }}>
        {t(`treachery.role.${identity.role}`)}
      </span>
      {card && (
        <div>
          <div className="font-display text-[26px] leading-tight font-black">{cardName(card, i18n.language)}</div>
          {fr && <div className="text-[13px] italic text-faint">{card.en.name}</div>}
        </div>
      )}
      <div className="rounded-lg bg-ink px-3 py-2.5">
        <span className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('treachery.goalLabel')}</span>
        <div className="mt-0.5 font-display text-[17px]">{t(`treachery.goal.${identity.role}`)}</div>
      </div>
      {card?.unveil && (
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('treachery.unveilCost')}</span>
          <span className="font-display text-[19px] font-black">{fr ? card.unveilFr : card.unveil}</span>
        </div>
      )}
      {card?.undercover && <p className="text-[13px] italic text-muted">{t('treachery.undercover')}</p>}
      {card && (
        <div className="flex flex-col gap-1.5 text-[15px] leading-normal">
          {(fr ? card.fr.text : card.en.text).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}
      {card && (
        <p className="text-[11px] text-faint">
          ill. {card.artist}
          {showLink && (
            <>
              {' · '}
              <a className="underline" href={`https://mtgtreachery.net/rules/oracle/?card=${card.anchor}`} target="_blank" rel="noreferrer">
                {t('treachery.original')}
              </a>
            </>
          )}
        </p>
      )}
    </div>
  )
}

/**
 * My identity on the phone left on the table: a neutral bar, the same for every role, that shows the card only
 * while held. Once my identity is public it is shown openly. Revealing (with powers) asks for a confirmation.
 */
export function IdentityPeek({ game, identity, busy, onReveal }: { game: GameState; identity: IdentityState | null; busy: boolean; onReveal: () => void }) {
  const { t, i18n } = useTranslation()
  const [peeking, setPeeking] = useState(false)
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const revealed = !!identity && (identity.revealed || (game.identities ?? []).some((i) => i.playerId === identity.playerId))

  // Hide the card as soon as the app leaves the screen.
  useEffect(() => {
    const hide = () => {
      if (document.visibilityState === 'hidden') setPeeking(false)
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('blur', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('blur', hide)
    }
  }, [])

  if (!identity) return null
  const card = cardById(identity.cardId)

  if (revealed) {
    return (
      <section className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-14 items-center justify-between gap-3 rounded-lg border bg-ink-raised px-4 text-left"
          style={{ borderColor: ROLE_COLOR[identity.role] }}
        >
          <span className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: ROLE_COLOR[identity.role] }}>
            {t(`treachery.role.${identity.role}`)}
          </span>
          <span className="truncate font-display text-lg">{card ? cardName(card, i18n.language) : t(`treachery.goal.${identity.role}`)}</span>
        </button>
        {open && <IdentityCard identity={identity} showLink />}
      </section>
    )
  }

  const show = () => setPeeking(true)
  const hide = () => setPeeking(false)
  return (
    <section className="flex flex-col gap-2">
      <button
        type="button"
        data-testid="identity-peek"
        onPointerDown={(e) => {
          e.preventDefault()
          show()
        }}
        onPointerUp={hide}
        onPointerCancel={hide}
        onPointerLeave={hide}
        onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && show()}
        onKeyUp={hide}
        onBlur={hide}
        onContextMenu={(e) => e.preventDefault()}
        className="flex min-h-16 touch-none items-center justify-center gap-3 rounded-lg border border-dashed border-rule bg-ink-deep text-[15px] text-parchment-2 select-none [-webkit-touch-callout:none]"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M9 8h6M9 12h6" />
        </svg>
        {t('treachery.hold')}
      </button>
      {game.treachery?.withPowers &&
        (confirming ? (
          <div className="flex flex-col gap-2 rounded-md border border-rule-soft bg-ink-raised p-3">
            <p className="text-sm text-parchment-2">{t('treachery.revealConfirm')}</p>
            <div className="flex gap-2">
              <Button
                variant="danger"
                className="flex-1"
                disabled={busy}
                onClick={() => {
                  setConfirming(false)
                  onReveal()
                }}
              >
                {t('treachery.reveal')}
              </Button>
              <Button variant="secondary" className="flex-1" onClick={() => setConfirming(false)}>
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        ) : (
          <button type="button" className="self-end px-1 py-2 text-sm text-muted underline" onClick={() => setConfirming(true)}>
            {t('treachery.revealAsk')}
          </button>
        ))}
      {peeking && (
        <div className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-center gap-3 overflow-hidden bg-ink-deep/95 px-5" aria-live="polite">
          <IdentityCard identity={identity} />
          <p className="text-center text-sm italic text-muted">{t('treachery.release')}</p>
        </div>
      )}
    </section>
  )
}

/** Role line under a player's name in Treachery: role and card once revealed, otherwise hidden. */
export function IdentityTag({ identity }: { identity?: IdentityState }) {
  const { t, i18n } = useTranslation()
  if (!identity) return <span className="text-xs italic text-faint">{t('treachery.hidden')}</span>
  const card = cardById(identity.cardId)
  return (
    <span className="truncate text-xs tracking-[0.06em] uppercase" style={{ color: ROLE_COLOR[identity.role] }}>
      {t(`treachery.role.${identity.role}`)}
      {card && <span className="normal-case tracking-normal"> · {cardName(card, i18n.language)}</span>}
    </span>
  )
}
