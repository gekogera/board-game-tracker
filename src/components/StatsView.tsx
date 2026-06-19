'use client'

import { useState } from 'react'
import PlayerAvatar from './PlayerAvatar'
import type { PlayerStats } from '@/lib/types'

type Tab = 'rank' | 'points' | 'amount'

const RANK_COLORS = ['#d4a017', '#9ca3af', '#b45309', '#d1d5db']
const RANK_LABELS = ['1位', '2位', '3位', '4位以下']
const RANK_MEDALS = ['🥇', '🥈', '🥉', '']

function RankBar({ counts, total }: { counts: Record<number, number>; total: number }) {
  if (total === 0) return <div className="h-5 rounded-full" style={{ background: '#e5d5a0' }} />
  const maxRank = Math.max(4, ...Object.keys(counts).map(Number))
  const segments = []
  for (let r = 1; r <= maxRank; r++) {
    const cnt = counts[r] ?? 0
    if (cnt === 0) continue
    segments.push({ rank: r, pct: (cnt / total) * 100, color: RANK_COLORS[Math.min(r - 1, 3)] })
  }
  return (
    <div className="flex h-5 rounded-full overflow-hidden" style={{ background: '#e5d5a0', gap: '1px' }}>
      {segments.map((s) => (
        <div key={s.rank} style={{ width: `${s.pct}%`, backgroundColor: s.color }}
          title={`${s.rank}位: ${Math.round(s.pct)}%`} />
      ))}
    </div>
  )
}

function ValueBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.max((value / max) * 100, 2) : 0
  return (
    <div className="h-5 rounded-full overflow-hidden" style={{ background: '#e5d5a0' }}>
      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  )
}

function fmt(n: number) { return n.toLocaleString('ja-JP') }

export default function StatsView({ stats }: { stats: PlayerStats[] }) {
  const [tab, setTab] = useState<Tab>('rank')
  const active = stats.filter((s) => s.games > 0)

  if (active.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-3">📊</div>
        <p className="text-sm" style={{ color: '#8ab090' }}>ゲームを記録すると統計が表示されます</p>
      </div>
    )
  }

  const maxPoints = Math.max(...active.map((s) => s.totalPoints), 1)
  const maxAmount = Math.max(...active.map((s) => Math.abs(s.totalAmount)), 1)
  const byPoints = [...active].sort((a, b) => b.totalPoints - a.totalPoints)
  const byAmount = [...active].sort((a, b) => b.totalAmount - a.totalAmount)
  const byRank = [...active].sort((a, b) => b.winRate - a.winRate)

  return (
    <div className="space-y-4">
      {/* タブ */}
      <div className="rounded-xl p-1 flex gap-1" style={{ background: '#0f1f14', border: '2px solid #c9a84c' }}>
        {([['rank', '🏆 順位分布'], ['points', '⭐ ポイント'], ['amount', '💰 金額']] as [Tab, string][]).map(
          ([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="flex-1 py-2 rounded-lg text-xs font-bold transition-all"
              style={tab === key
                ? { background: 'linear-gradient(180deg, #e8b84b 0%, #c4870a 100%)', color: '#1a0a00', boxShadow: '0 2px 4px rgba(0,0,0,0.3)' }
                : { color: '#8a9e8e' }}
            >
              {label}
            </button>
          )
        )}
      </div>

      {tab === 'rank' && (
        <>
          {/* 凡例 */}
          <div className="flex flex-wrap gap-3 px-1">
            {RANK_LABELS.map((label, i) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: RANK_COLORS[i] }} />
                <span className="text-xs font-medium" style={{ color: '#a0c0a8' }}>{RANK_MEDALS[i]} {label}</span>
              </div>
            ))}
          </div>
          <div className="space-y-3">
            {byRank.map((player) => {
              const maxRankAll = Math.max(4, ...Object.keys(player.rankCounts).map(Number))
              return (
                <div key={player.id} className="card p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <PlayerAvatar player={player} size="md" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm" style={{ color: '#1a0a00' }}>{player.name}</p>
                      <p className="text-xs" style={{ color: '#9d7d3a' }}>{player.games}試合</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold" style={{ color: '#d4a017' }}>
                        {Math.round(player.winRate * 100)}%
                      </p>
                      <p className="text-xs" style={{ color: '#9d7d3a' }}>1位率</p>
                    </div>
                  </div>
                  <RankBar counts={player.rankCounts} total={player.games} />
                  <div
                    className="grid mt-2 gap-1"
                    style={{ gridTemplateColumns: `repeat(${Math.min(maxRankAll, 6)}, 1fr)` }}
                  >
                    {Array.from({ length: Math.min(maxRankAll, 6) }, (_, i) => i + 1).map((r) => {
                      const cnt = player.rankCounts[r] ?? 0
                      const pct = player.games > 0 ? Math.round((cnt / player.games) * 100) : 0
                      return (
                        <div key={r} className="text-center">
                          <p className="text-xs font-bold" style={{ color: '#1a0a00' }}>{pct}%</p>
                          <p className="text-xs" style={{ color: '#9d7d3a' }}>{r}位</p>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {tab === 'points' && (
        <div className="space-y-3">
          {byPoints.map((player, i) => (
            <div key={player.id} className="card p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm font-bold w-5 text-center" style={{ color: '#c9a84c' }}>{i + 1}</span>
                <PlayerAvatar player={player} size="sm" />
                <span className="flex-1 text-sm font-semibold truncate" style={{ color: '#1a0a00' }}>
                  {player.name}
                </span>
                <span className="font-bold text-base tabular-nums" style={{ color: '#4c1d95' }}>
                  {fmt(player.totalPoints)}<span className="text-xs font-normal ml-0.5" style={{ color: '#7c3a9e' }}>pt</span>
                </span>
              </div>
              <ValueBar value={player.totalPoints} max={maxPoints} color="#7c3aed" />
              <p className="text-xs mt-1" style={{ color: '#9d7d3a' }}>
                平均 {player.games > 0 ? fmt(Math.round(player.totalPoints / player.games)) : 0}pt / 試合
              </p>
            </div>
          ))}
          {active.every((s) => s.totalPoints === 0) && (
            <p className="text-center text-sm py-8" style={{ color: '#8ab090' }}>ポイントが記録されていません</p>
          )}
        </div>
      )}

      {tab === 'amount' && (
        <div className="space-y-3">
          {byAmount.map((player, i) => (
            <div key={player.id} className="card p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm font-bold w-5 text-center" style={{ color: '#c9a84c' }}>{i + 1}</span>
                <PlayerAvatar player={player} size="sm" />
                <span className="flex-1 text-sm font-semibold truncate" style={{ color: '#1a0a00' }}>
                  {player.name}
                </span>
                <span className="font-bold text-base tabular-nums" style={{ color: player.totalAmount >= 0 ? '#065f46' : '#991b1b' }}>
                  {player.totalAmount >= 0 ? '' : '-'}¥{fmt(Math.abs(player.totalAmount))}
                </span>
              </div>
              <ValueBar value={Math.abs(player.totalAmount)} max={maxAmount} color={player.totalAmount >= 0 ? '#10b981' : '#ef4444'} />
              <p className="text-xs mt-1" style={{ color: '#9d7d3a' }}>
                平均 {player.totalAmount >= 0 ? '' : '-'}¥{player.games > 0 ? fmt(Math.round(Math.abs(player.totalAmount) / player.games)) : 0} / 試合
              </p>
            </div>
          ))}
          {active.every((s) => s.totalAmount === 0) && (
            <p className="text-center text-sm py-8" style={{ color: '#8ab090' }}>金額が記録されていません</p>
          )}
        </div>
      )}
    </div>
  )
}
