import type { TreacheryRole } from '../api/types'

export const ROLES: TreacheryRole[] = ['Leader', 'Guardian', 'Assassin', 'Traitor']

/** Role color, shown only on revealed identities. */
export const ROLE_COLOR: Record<TreacheryRole, string> = {
  Leader: 'var(--color-brass)',
  Guardian: '#8FB3A2',
  Assassin: 'var(--color-ember)',
  Traitor: '#9B7BB8',
}

/** Official Treachery distribution (CR 907.3c), mirrors GameRules.TreacheryDistribution. */
export function distribution(players: number): Record<TreacheryRole, number> {
  if (players <= 4) return { Leader: 1, Guardian: 0, Assassin: 2, Traitor: 1 }
  if (players === 5) return { Leader: 1, Guardian: 1, Assassin: 2, Traitor: 1 }
  if (players === 6) return { Leader: 1, Guardian: 1, Assassin: 3, Traitor: 1 }
  if (players === 7) return { Leader: 1, Guardian: 2, Assassin: 3, Traitor: 1 }
  return { Leader: 1, Guardian: 2, Assassin: 3, Traitor: 2 }
}
