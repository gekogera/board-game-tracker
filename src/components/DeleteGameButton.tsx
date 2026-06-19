'use client'

import { useTransition } from 'react'
import { deleteGame } from '@/app/actions'

export default function DeleteGameButton({ gameId }: { gameId: string }) {
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!confirm('この記録を削除しますか？')) return
    startTransition(async () => {
      await deleteGame(gameId)
    })
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="p-1.5 rounded-lg transition-colors flex-shrink-0 disabled:opacity-40"
      style={{ color: '#c9a84c', opacity: 0.6 }}
      onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
      onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.6')}
      aria-label="削除"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  )
}
