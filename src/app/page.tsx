import { createClient } from '@/lib/supabase-server'
import type { GameWithParticipants, PlayerStats } from '@/lib/types'
import TabView from '@/components/TabView'

export default async function Home() {
  const supabase = createClient()

  const [{ data: players }, { data: games }, { data: allParticipants }] = await Promise.all([
    supabase.from('players').select('*').order('created_at', { ascending: true }),
    supabase
      .from('games')
      .select('*, game_participants(*, player:players(*))')
      .order('played_at', { ascending: false })
      .limit(100),
    supabase
      .from('game_participants')
      .select('player_id, is_winner, rank, points, amount'),
  ])

  const playerList = players ?? []
  const gameList = (games ?? []) as GameWithParticipants[]
  const parts = allParticipants ?? []

  const stats: PlayerStats[] = playerList.map((player) => {
    const mine = parts.filter((p) => p.player_id === player.id)
    const rankCounts: Record<number, number> = {}
    let totalPoints = 0
    let totalAmount = 0

    mine.forEach((p) => {
      const r = p.rank ?? (p.is_winner ? 1 : null)
      if (r !== null) rankCounts[r] = (rankCounts[r] ?? 0) + 1
      if (p.points != null) totalPoints += Number(p.points)
      if (p.amount != null) totalAmount += Number(p.amount)
    })

    const wins = rankCounts[1] ?? 0
    return {
      ...player,
      wins,
      games: mine.length,
      winRate: mine.length > 0 ? wins / mine.length : 0,
      rankCounts,
      totalPoints,
      totalAmount,
    }
  })

  return <TabView games={gameList} players={playerList} stats={stats} />
}
