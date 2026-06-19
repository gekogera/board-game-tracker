'use client'

import { useRef, useState, useTransition } from 'react'
import { addPlayer } from '@/app/actions'

const COLORS = [
  '#6366f1', '#ec4899', '#f97316', '#22c55e',
  '#3b82f6', '#a855f7', '#ef4444', '#14b8a6',
  '#f59e0b', '#64748b',
]

export default function AddPlayerForm() {
  const [selectedColor, setSelectedColor] = useState(COLORS[0])
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    data.set('color', selectedColor)
    setError(null)

    startTransition(async () => {
      const result = await addPlayer(data)
      if (result?.error) {
        setError(result.error)
      } else {
        formRef.current?.reset()
        setSelectedColor(COLORS[0])
      }
    })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="card p-4">
      <h3 className="font-bold mb-4 tracking-wide" style={{ color: '#7c3f00' }}>
        ➕ プレイヤーを追加
      </h3>

      <div className="space-y-3">
        <input
          name="name"
          type="text"
          placeholder="プレイヤー名"
          maxLength={20}
          required
          className="input-parchment"
        />

        <div>
          <p className="text-xs font-medium mb-2" style={{ color: '#9d7d3a' }}>アバターの色</p>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                className="w-8 h-8 rounded-full transition-all"
                style={{
                  backgroundColor: color,
                  transform: selectedColor === color ? 'scale(1.3)' : 'scale(1)',
                  boxShadow: selectedColor === color
                    ? `0 0 0 2px #fdf6e3, 0 0 0 4px ${color}, 0 4px 8px rgba(0,0,0,0.3)`
                    : '0 2px 4px rgba(0,0,0,0.3)',
                }}
                aria-label={color}
              />
            ))}
          </div>
        </div>

        {error && (
          <p className="text-xs rounded-xl px-3 py-2" style={{ color: '#991b1b', background: '#fef2f2', border: '1px solid #fca5a5' }}>
            {error}
          </p>
        )}

        <button type="submit" disabled={isPending} className="btn-gold w-full rounded-xl py-3 text-sm">
          {isPending ? '追加中...' : '追加する'}
        </button>
      </div>
    </form>
  )
}
