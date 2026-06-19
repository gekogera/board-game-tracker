'use client'

import { useTransition } from 'react'
import { deletePlayer } from '@/app/actions'

export default function DeletePlayerButton({ playerId }: { playerId: string }) {
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!confirm('このプレイヤーを削除しますか？\n関連する試合記録は残ります。')) return
    startTransition(async () => {
      await deletePlayer(playerId)
    })
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="p-2 rounded-lg transition-colors disabled:opacity-40"
      style={{ color: '#c9a84c', opacity: 0.5 }}
      onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
      onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.5')}
      aria-label="削除"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    </button>
  )
}
