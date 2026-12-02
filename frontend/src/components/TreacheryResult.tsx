import { useTranslation } from 'react-i18next'
import type { GameState } from '../api/types'
import { cardById } from '../treachery/cards'
import { distribution, ROLE_COLOR, ROLES } from '../treachery/roles'
import { cardName } from './IdentityPeek'

/** Headline and subtitle of a finished Treachery game. */
export function useTreacheryHeadline(game: GameState) {
  const { t } = useTranslation()
  const team = game.winningTeam ?? null
  const traitor = team === 'Traitor' ? game.players.find((p) => p.playerId === game.winnerPlayerIds?.[0]) : undefined
  const key = team ?? 'Nobody'
  return {
    title: t(`treachery.win.${key}`, { name: traitor?.displayName ?? '' }),
    subtitle: t(`treachery.winSub.${key}`),
    color: team === 'Leader' ? ROLE_COLOR.Leader : team === 'Assassins' ? ROLE_COLOR.Assassin : team === 'Traitor' ? ROLE_COLOR.Traitor : undefined,
  }
}

/** Roles still hidden, from the public distribution minus what has been revealed. */
export function HiddenRoles({ game, className = '' }: { game: GameState; className?: string }) {
  const { t } = useTranslation()
  const total = distribution(game.players.length)
  const shown = game.identities ?? []
  return (
    <p className={`flex flex-wrap items-baseline justify-center gap-x-6 gap-y-1 ${className}`} data-testid="hidden-roles">
      <span className="italic text-muted">{t('treachery.stillHidden')}</span>
      {ROLES.filter((r) => r !== 'Leader' && total[r] > 0).map((r) => {
        const left = total[r] - shown.filter((i) => i.role === r).length
        return (
          <span key={r} className={left === 0 ? 'text-faint line-through' : 'text-parchment-2'}>
            {t(`treachery.count.${r}`, { count: left === 0 ? total[r] : left })}
          </span>
        )
      })}
    </p>
  )
}

/** Every player with their role and card once the game is over; winners highlighted. */
export function TreacheryRoster({ game, large = false }: { game: GameState; large?: boolean }) {
  const { t, i18n } = useTranslation()
  const winners = new Set(game.winnerPlayerIds ?? [])
  return (
    <ul className={`grid gap-3 ${large ? 'grid-cols-[repeat(auto-fit,minmax(150px,1fr))]' : 'grid-cols-2'}`} data-testid="treachery-roster">
      {game.players.map((p) => {
        const identity = game.identities?.find((i) => i.playerId === p.playerId)
        const color = identity ? ROLE_COLOR[identity.role] : 'var(--color-rule)'
        const won = winners.has(p.playerId)
        return (
          <li
            key={p.playerId}
            className={`flex flex-col items-center gap-1 rounded-lg bg-ink-raised px-2 py-3 text-center ${won ? 'border-2' : 'border opacity-60'}`}
            style={{ borderColor: won ? color : 'var(--color-rule-faint)' }}
          >
            {identity && (
              <span className={`${large ? 'text-[clamp(0.8rem,1.8vh,1.1rem)]' : 'text-xs'} uppercase tracking-[0.18em]`} style={{ color }}>
                {t(`treachery.role.${identity.role}`)}
              </span>
            )}
            <span className={`font-display font-black ${large ? 'text-[clamp(1.4rem,4vh,2.4rem)]' : 'text-xl'}`}>{p.displayName}</span>
            {identity?.cardId != null && <CardName id={identity.cardId} lang={i18n.language} large={large} />}
          </li>
        )
      })}
    </ul>
  )
}

function CardName({ id, lang, large }: { id: number; lang: string; large: boolean }) {
  const card = cardById(id)
  if (!card) return null
  return <span className={`italic text-parchment-2 ${large ? 'text-[clamp(0.8rem,1.9vh,1.2rem)]' : 'text-sm'}`}>{cardName(card, lang)}</span>
}
