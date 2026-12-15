export type GameStatus = 'Lobby' | 'InProgress' | 'Finished' | 'Cancelled'

/** Only Scryfall art crops are accepted by the server (GameRules.CommanderArtPrefix). */
export const COMMANDER_ART_PREFIX = 'https://cards.scryfall.io/art_crop/'

/** Commander card chosen by a player (from Scryfall). */
export interface Commander {
  name: string
  /** Scryfall `art_crop` image URL. */
  artUrl: string
  artist: string
}

export interface PlayerState {
  playerId: string
  displayName: string
  life: number
  poison: number
  /** Commander damage received, keyed by source player id. */
  commanderDamage: Record<string, number>
  conceded: boolean
  isEliminated: boolean
  /** Highest counter-action sequence number from this player's device included in this state. */
  ackSeq: number
  commander?: Commander | null
}

export interface GameLogEntry {
  at: string
  actorPlayerId: string
  message: string
  targetPlayerId?: string | null
  value?: number | null
  detail?: string | null
}

export type GameMode = 'Normal' | 'Blitz'

export interface BlitzSettings {
  baseSeconds: number
  penalty: boolean
}

export type TreacheryRole = 'Leader' | 'Guardian' | 'Assassin' | 'Traitor'
export type TreacheryTeam = 'Leader' | 'Assassins' | 'Traitor'

export interface TreacherySettings {
  withPowers: boolean
}

/** Settings the host changes in the lobby. */
export interface GameSettings {
  startingLife: number
  mode: GameMode
  blitz: BlitzSettings | null
  treachery: TreacherySettings | null
  planechase: boolean
  planarDie: PlanarDieSettings | null
}

export type PlanarDieFace = 'Blank' | 'Chaos' | 'Planeswalk'

/** How many of the planar die's six faces are Chaos and Planeswalk; the others are blank. */
export interface PlanarDieSettings {
  chaosFaces: number
  planeswalkFaces: number
}

export const PLANAR_DIE_FACES = 6
export const DEFAULT_PLANAR_DIE: PlanarDieSettings = { chaosFaces: 1, planeswalkFaces: 1 }

export interface PlanarRoll {
  /** Rank of the roll in the game, from 1: each new number is a new roll to show. */
  number: number
  face: PlanarDieFace
  playerId: string
  at: string
}

/** Shared planar deck (Planechase); the cards to come never reach a device. */
export interface PlanarState {
  currentCardId: string
  /** Rolls this turn: the next roll costs that much mana. */
  rollsThisTurn: number
  lastRoll?: PlanarRoll | null
}

/** A Treachery identity. Only revealed ones (and your own, via MyIdentity) ever reach a device. */
export interface IdentityState {
  playerId: string
  role: TreacheryRole
  /** Identity card id (mtgtreachery.net oracle), absent without powers. */
  cardId?: number | null
  revealed: boolean
}

export interface TreacheryOutcome {
  /** Winning side; absent when nobody wins. */
  team?: TreacheryTeam | null
  winners: string[]
}

/** Seat reclaim waiting for the host's answer. */
export interface ReclaimRequest {
  playerId: string
  expiresAt: string
}

export interface ReclaimTicket {
  requestToken: string
  playerId: string
}

export interface TurnState {
  activePlayerId: string
  round: number
  /** Time used this turn, excluding the running period. */
  elapsedMs: number
  /** When the clock last started; null while frozen. */
  runningSince?: string | null
  combat: boolean
  paused: boolean
  penaltySeconds: number
  /** When the turn passes because the active player is eliminated. */
  skipAt?: string | null
  /** Turn limit in seconds (Blitz). */
  limitSeconds?: number | null
}

export interface GameState {
  id: string
  hostPlayerId: string
  status: GameStatus
  mode: GameMode
  blitz?: BlitzSettings | null
  /** Hidden roles (Treachery), absent otherwise. */
  treachery?: TreacherySettings | null
  planechaseEnabled?: boolean
  /** Planar deck once started (Planechase), absent otherwise. */
  planar?: PlanarState | null
  planarDie?: PlanarDieSettings
  /** Revealed identities only (the Leader, revealed and eliminated players; all once finished). */
  identities?: IdentityState[]
  winningTeam?: TreacheryTeam | null
  winnerPlayerIds?: string[]
  pendingOutcome?: TreacheryOutcome | null
  pendingReclaim?: ReclaimRequest | null
  turn?: TurnState | null
  /** Player who takes the first turn; null means seat I. */
  firstPlayerId?: string | null
  /** Server clock when this copy was sent. */
  serverTime: string
  startingLife: number
  createdAt: string
  startedAt?: string | null
  finishedAt?: string | null
  lastActivityAt: string
  winnerPlayerId?: string | null
  pendingWinnerPlayerId?: string | null
  pendingFinishAt?: string | null
  suppressedWinnerPlayerId?: string | null
  players: PlayerState[]
  log: GameLogEntry[]
  version: number
}

export interface GameSummary {
  id: string
  hostName: string
  playerCount: number
  startingLife: number
  status: GameStatus
  createdAt: string
}

export interface SeatDto {
  game: GameState
  playerId: string
  seatToken: string
  /** True when an existing seat of the same name was taken back. */
  reclaimed: boolean
}

export const MAX_PLAYERS = 8
export const TREACHERY_MIN_PLAYERS = 4
export const MAX_NAME_LENGTH = 20
export const LIFE_OPTIONS = [20, 25, 30, 40] as const
export const BLITZ_BASE_OPTIONS = [15, 30, 60] as const
