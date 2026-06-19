export type Player = {
  id: string
  name: string
  color: string
  created_at: string
}

export type Game = {
  id: string
  title: string
  played_at: string
  notes: string | null
  created_at: string
}

export type GameParticipant = {
  id: string
  game_id: string
  player_id: string
  is_winner: boolean
  rank: number | null
  points: number | null
  amount: number | null
  created_at: string
  player?: Player
}

export type GameWithParticipants = Game & {
  game_participants: (GameParticipant & { player: Player })[]
}

export type PlayerStats = Player & {
  wins: number
  games: number
  winRate: number
  rankCounts: Record<number, number>
  totalPoints: number
  totalAmount: number
}
