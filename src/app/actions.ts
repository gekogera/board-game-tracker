'use server'

import { createClient } from '@/lib/supabase-server'
import { refresh } from 'next/cache'

export async function addPlayer(formData: FormData) {
  const name = formData.get('name') as string
  const color = formData.get('color') as string

  if (!name?.trim()) return { error: 'プレイヤー名を入力してください' }

  const supabase = createClient()
  const { error } = await supabase
    .from('players')
    .insert({ name: name.trim(), color: color || '#6366f1' })

  if (error) return { error: error.message }
  refresh()
  return { success: true }
}

export async function deletePlayer(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('players').delete().eq('id', id)
  if (error) return { error: error.message }
  refresh()
  return { success: true }
}

type ParticipantInput = {
  player_id: string
  rank: number | null
  points: number | null
  amount: number | null
}

type RecordGameInput = {
  title: string
  played_at: string
  notes: string
  participants: ParticipantInput[]
}

export async function recordGame(data: RecordGameInput) {
  const { title, played_at, notes, participants } = data

  if (!title?.trim()) return { error: 'ゲーム名を入力してください' }
  if (participants.length < 1) return { error: 'プレイヤーを選択してください' }

  const supabase = createClient()

  const { data: game, error: gameError } = await supabase
    .from('games')
    .insert({
      title: title.trim(),
      notes: notes?.trim() || null,
      played_at: played_at || new Date().toISOString(),
    })
    .select()
    .single()

  if (gameError || !game) return { error: gameError?.message ?? '保存に失敗しました' }

  const rows = participants.map((p) => ({
    game_id: game.id,
    player_id: p.player_id,
    rank: p.rank,
    points: p.points,
    amount: p.amount,
    is_winner: p.rank === 1,
  }))

  const { error: participantError } = await supabase
    .from('game_participants')
    .insert(rows)

  if (participantError) {
    await supabase.from('games').delete().eq('id', game.id)
    return { error: participantError.message }
  }

  refresh()
  return { success: true }
}

export async function deleteGame(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('games').delete().eq('id', id)
  if (error) return { error: error.message }
  refresh()
  return { success: true }
}
