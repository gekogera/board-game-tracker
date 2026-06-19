'use client'

import { useState, useTransition, useRef } from 'react'
import { recordGame } from '@/app/actions'
import PlayerAvatar from './PlayerAvatar'
import type { Player } from '@/lib/types'

type Props = {
  players: Player[]
  onSuccess?: () => void
}

const RANK_LABELS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }
const rankLabel = (rank: number) => RANK_LABELS[rank] ?? `${rank}位`

const POINT_OPTIONS = [2, 3, 4, 5, 6, 7, 8, 9, 10]

const AMOUNT_PRESETS = [
  -5000, -4000, -3000, -2000, -1500, -1000, -800, -500, -300, -200, -100,
  0,
  100, 200, 300, 500, 800, 1000, 1500, 2000, 3000, 4000, 5000,
]

const SELECT_STYLE = {
  background: '#fffbf0',
  border: '1.5px solid #c9a84c',
  borderRadius: '0.5rem',
  padding: '0.375rem 0.5rem',
  fontSize: '0.8rem',
  color: '#1a0a00',
  width: '100%',
  appearance: 'none' as const,
  WebkitAppearance: 'none' as const,
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23c9a84c' stroke-width='2.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 0.5rem center',
  paddingRight: '1.75rem',
}

function getAmountValue(select: string, custom: string): number | null {
  if (select === 'custom') return custom !== '' ? parseFloat(custom) : null
  if (select === '') return null
  return parseFloat(select)
}

export default function RecordGameForm({ players, onSuccess }: Props) {
  const [rankedOrder, setRankedOrder] = useState<string[]>([])
  const [pointsMap, setPointsMap] = useState<Record<string, string>>({})
  const [amountSelectMap, setAmountSelectMap] = useState<Record<string, string>>({})
  const [amountCustomMap, setAmountCustomMap] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const titleRef = useRef<HTMLInputElement>(null)
  const notesRef = useRef<HTMLTextAreaElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)

  function togglePlayer(id: string) {
    setRankedOrder((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  function moveUp(index: number) {
    if (index === 0) return
    setRankedOrder((prev) => {
      const next = [...prev]
      ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
      return next
    })
  }

  function moveDown(index: number) {
    setRankedOrder((prev) => {
      if (index >= prev.length - 1) return prev
      const next = [...prev]
      ;[next[index], next[index + 1]] = [next[index + 1], next[index]]
      return next
    })
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (rankedOrder.length < 1) { setError('プレイヤーを選択してください'); return }
    setError(null)

    const participants = rankedOrder.map((player_id, index) => ({
      player_id,
      rank: index + 1,
      points: pointsMap[player_id] ? parseFloat(pointsMap[player_id]) : null,
      amount: getAmountValue(amountSelectMap[player_id] ?? '', amountCustomMap[player_id] ?? ''),
    }))

    startTransition(async () => {
      const result = await recordGame({
        title: titleRef.current?.value ?? '',
        played_at: dateRef.current?.value ?? new Date().toISOString(),
        notes: notesRef.current?.value ?? '',
        participants,
      })
      if (result?.error) {
        setError(result.error)
      } else {
        setRankedOrder([])
        setPointsMap({})
        setAmountSelectMap({})
        setAmountCustomMap({})
        if (titleRef.current) titleRef.current.value = ''
        if (notesRef.current) notesRef.current.value = ''
        onSuccess?.()
      }
    })
  }

  const nowLocal = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString().slice(0, 16)

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* 基本情報 */}
      <div className="card p-4 space-y-3">
        <h3 className="font-bold text-sm tracking-wide" style={{ color: '#7c3f00' }}>🎮 ゲーム情報</h3>
        <input
          ref={titleRef}
          type="text"
          placeholder="ゲーム名（例：カタン、ドミニオン...）"
          maxLength={50}
          required
          className="input-parchment"
        />
        <input
          ref={dateRef}
          type="datetime-local"
          defaultValue={nowLocal}
          className="input-parchment"
        />
      </div>

      {/* プレイヤー選択 */}
      <div className="card p-4">
        <h3 className="font-bold text-sm tracking-wide mb-3" style={{ color: '#7c3f00' }}>
          👥 参加プレイヤー
          <span className="font-normal ml-2" style={{ color: '#9d7d3a' }}>
            {rankedOrder.length > 0 ? `${rankedOrder.length}人選択中` : 'タップして選択'}
          </span>
        </h3>
        {players.length === 0 ? (
          <p className="text-sm text-center py-4" style={{ color: '#9d7d3a' }}>
            先にプレイヤーを登録してください
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {players.map((player) => {
              const idx = rankedOrder.indexOf(player.id)
              const isSelected = idx !== -1
              return (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => togglePlayer(player.id)}
                  className="relative flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all"
                  style={{
                    background: isSelected ? '#fef3c7' : '#fffbf0',
                    border: isSelected ? '2px solid #f0d060' : '2px solid #e5d5a0',
                    boxShadow: isSelected ? '0 2px 8px rgba(200,160,0,0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
                  }}
                >
                  {isSelected && (
                    <span className="absolute top-1 right-1.5 text-xs font-bold" style={{ color: '#92400e' }}>
                      {rankLabel(idx + 1)}
                    </span>
                  )}
                  <PlayerAvatar player={player} size="md" />
                  <span className="text-xs font-semibold truncate w-full text-center" style={{ color: '#1a0a00' }}>
                    {player.name}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* 順位・ポイント・金額 */}
      {rankedOrder.length > 0 && (
        <div className="card p-4">
          <h3 className="font-bold text-sm tracking-wide mb-3" style={{ color: '#7c3f00' }}>
            🏆 順位・ポイント・金額
            <span className="font-normal text-xs ml-2" style={{ color: '#9d7d3a' }}>↕ で並び替え</span>
          </h3>
          <div className="space-y-2">
            {rankedOrder.map((playerId, index) => {
              const player = players.find((p) => p.id === playerId)
              if (!player) return null
              const amountSel = amountSelectMap[playerId] ?? ''
              const isCustom = amountSel === 'custom'
              return (
                <div
                  key={playerId}
                  className="rounded-xl p-3"
                  style={{ background: '#fffbf0', border: '1.5px solid #e5d5a0' }}
                >
                  {/* プレイヤー行 */}
                  <div className="flex items-center gap-2">
                    <span className="text-lg w-8 text-center flex-shrink-0">{rankLabel(index + 1)}</span>
                    <PlayerAvatar player={player} size="sm" />
                    <span className="flex-1 text-sm font-semibold truncate" style={{ color: '#1a0a00' }}>
                      {player.name}
                    </span>
                    <div className="flex flex-col">
                      <button type="button" onClick={() => moveUp(index)} disabled={index === 0}
                        className="p-0.5 disabled:opacity-20" style={{ color: '#c9a84c' }}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
                        </svg>
                      </button>
                      <button type="button" onClick={() => moveDown(index)} disabled={index === rankedOrder.length - 1}
                        className="p-0.5 disabled:opacity-20" style={{ color: '#c9a84c' }}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* ポイント・金額行 */}
                  <div className="flex gap-2 mt-2.5 ml-10">
                    {/* ポイント（プルダウン） */}
                    <div className="flex-1">
                      <label className="text-xs block mb-1" style={{ color: '#9d7d3a' }}>⭐ ポイント</label>
                      <div className="relative">
                        <select
                          value={pointsMap[playerId] ?? ''}
                          onChange={(e) => setPointsMap((p) => ({ ...p, [playerId]: e.target.value }))}
                          style={{ ...SELECT_STYLE, color: pointsMap[playerId] ? '#4c1d95' : '#9d7d3a' }}
                        >
                          <option value="">—</option>
                          {POINT_OPTIONS.map((pt) => (
                            <option key={pt} value={String(pt)}>{pt}pt</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* 金額（プルダウン＋カスタム） */}
                    <div className="flex-1">
                      <label className="text-xs block mb-1" style={{ color: '#9d7d3a' }}>💰 金額</label>
                      <div className="relative">
                        <select
                          value={amountSel}
                          onChange={(e) =>
                            setAmountSelectMap((p) => ({ ...p, [playerId]: e.target.value }))
                          }
                          style={{
                            ...SELECT_STYLE,
                            color: amountSel && amountSel !== 'custom'
                              ? (parseFloat(amountSel) < 0 ? '#991b1b' : parseFloat(amountSel) > 0 ? '#065f46' : '#1a0a00')
                              : amountSel === 'custom' ? '#1a0a00' : '#9d7d3a',
                          }}
                        >
                          <option value="">—</option>
                          {AMOUNT_PRESETS.map((amt) => (
                            <option key={amt} value={String(amt)}>
                              {amt > 0 ? `+¥${amt.toLocaleString()}` : amt < 0 ? `-¥${Math.abs(amt).toLocaleString()}` : '¥0'}
                            </option>
                          ))}
                          <option value="custom">✏️ 直接入力</option>
                        </select>
                      </div>
                      {/* カスタム入力欄 */}
                      {isCustom && (
                        <input
                          type="number"
                          placeholder="金額を入力"
                          value={amountCustomMap[playerId] ?? ''}
                          onChange={(e) =>
                            setAmountCustomMap((p) => ({ ...p, [playerId]: e.target.value }))
                          }
                          className="mt-1.5 w-full rounded-lg px-2.5 py-1.5 text-sm focus:outline-none"
                          style={{
                            background: '#fffbf0',
                            border: '1.5px solid #c9a84c',
                            color: amountCustomMap[playerId] && parseFloat(amountCustomMap[playerId]) < 0 ? '#991b1b' : '#065f46',
                          }}
                          autoFocus
                        />
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* メモ */}
      <div className="card p-4">
        <h3 className="font-bold text-sm tracking-wide mb-2" style={{ color: '#7c3f00' }}>📝 メモ（任意）</h3>
        <textarea
          ref={notesRef}
          placeholder="コメントや感想など..."
          rows={2}
          maxLength={200}
          className="input-parchment resize-none"
        />
      </div>

      {error && (
        <p className="text-xs rounded-xl px-3 py-2" style={{ color: '#991b1b', background: '#fef2f2', border: '1px solid #fca5a5' }}>
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending || players.length === 0}
        className="btn-gold w-full rounded-xl py-4 text-base"
      >
        {isPending ? '記録中...' : '🎲 記録する'}
      </button>
    </form>
  )
}
