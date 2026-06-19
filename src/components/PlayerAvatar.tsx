import type { Player } from '@/lib/types'

type Props = {
  player: Player
  size?: 'sm' | 'md' | 'lg'
  showName?: boolean
  isWinner?: boolean
}

const sizes = {
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-14 h-14 text-xl',
}

export default function PlayerAvatar({ player, size = 'md', showName, isWinner }: Props) {
  const initial = player.name.charAt(0).toUpperCase()

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative">
        <div
          className={`${sizes[size]} rounded-full flex items-center justify-center font-bold text-white flex-shrink-0`}
          style={{
            backgroundColor: player.color,
            boxShadow: isWinner
              ? `0 0 0 2px #f0d060, 0 0 0 4px ${player.color}80, 0 2px 8px rgba(0,0,0,0.4)`
              : '0 2px 6px rgba(0,0,0,0.35)',
          }}
        >
          {initial}
        </div>
        {isWinner && (
          <span className="absolute -top-2 -right-1 text-base leading-none drop-shadow">👑</span>
        )}
      </div>
      {showName && (
        <span className="text-xs text-amber-200 max-w-12 truncate text-center">{player.name}</span>
      )}
    </div>
  )
}
