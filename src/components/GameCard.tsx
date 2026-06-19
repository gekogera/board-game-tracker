import DeleteGameButton from './DeleteGameButton'
import PlayerAvatar from './PlayerAvatar'
import type { GameWithParticipants } from '@/lib/types'

const RANK_STYLES: Record<number, { bg: string; text: string; border: string; label: string }> = {
  1: { bg: '#fef9c3', text: '#92400e', border: '#f0d060', label: '🥇' },
  2: { bg: '#f3f4f6', text: '#374151', border: '#d1d5db', label: '🥈' },
  3: { bg: '#fff7ed', text: '#9a3412', border: '#fed7aa', label: '🥉' },
}
const defaultRankStyle = { bg: '#f9fafb', text: '#6b7280', border: '#e5e7eb', label: '' }

function getRankStyle(rank: number) {
  return RANK_STYLES[rank] ?? { ...defaultRankStyle, label: `${rank}位` }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function fmt(n: number) {
  return n.toLocaleString('ja-JP')
}

export default function GameCard({ game }: { game: GameWithParticipants }) {
  const sorted = [...game.game_participants].sort((a, b) => {
    const ra = a.rank ?? (a.is_winner ? 1 : 999)
    const rb = b.rank ?? (b.is_winner ? 1 : 999)
    return ra - rb
  })

  const hasPoints = sorted.some((p) => p.points != null)
  const hasAmount = sorted.some((p) => p.amount != null)

  return (
    <div className="card p-0 overflow-hidden">
      {/* ヘッダー */}
      <div
        className="px-4 py-3 flex items-start justify-between gap-2"
        style={{ background: 'linear-gradient(180deg, #2a1a0a 0%, #1e1206 100%)', borderBottom: '1px solid #c9a84c' }}
      >
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-base truncate" style={{ color: '#f0d060' }}>
            {game.title}
          </h3>
          <p className="text-xs mt-0.5" style={{ color: '#9d7d3a' }}>
            {formatDate(game.played_at)}
          </p>
        </div>
        <DeleteGameButton gameId={game.id} />
      </div>

      {/* 順位リスト */}
      <div className="p-3 space-y-2">
        {sorted.map((p) => {
          const rank = p.rank ?? (p.is_winner ? 1 : null)
          const style = rank !== null ? getRankStyle(rank) : defaultRankStyle

          return (
            <div
              key={p.id}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2"
              style={{
                backgroundColor: style.bg,
                border: `1.5px solid ${style.border}`,
              }}
            >
              <span className="text-base w-7 text-center flex-shrink-0 font-bold" style={{ color: style.text }}>
                {rank !== null ? style.label || `${rank}位` : '—'}
              </span>
              <PlayerAvatar player={p.player} size="sm" isWinner={rank === 1} />
              <span className="flex-1 text-sm font-semibold truncate" style={{ color: '#1a0a00' }}>
                {p.player.name}
              </span>
              {hasPoints && (
                <span className="text-xs font-bold tabular-nums" style={{ color: '#4c1d95' }}>
                  {p.points != null ? `${fmt(p.points)}pt` : '—'}
                </span>
              )}
              {hasAmount && (
                <span className="text-xs font-bold tabular-nums" style={{ color: '#065f46' }}>
                  {p.amount != null ? `¥${fmt(p.amount)}` : '—'}
                </span>
              )}
            </div>
          )
        })}
      </div>

      {game.notes && (
        <div className="px-4 pb-3">
          <p
            className="text-xs rounded-lg px-3 py-2"
            style={{ background: '#f5ead0', color: '#7c5c1e', border: '1px solid #d4b87c' }}
          >
            📝 {game.notes}
          </p>
        </div>
      )}
    </div>
  )
}
