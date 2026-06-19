'use client'

import { useState } from 'react'
import type { Player, GameWithParticipants, PlayerStats } from '@/lib/types'
import GameCard from './GameCard'
import PlayerAvatar from './PlayerAvatar'
import AddPlayerForm from './AddPlayerForm'
import DeletePlayerButton from './DeletePlayerButton'
import RecordGameForm from './RecordGameForm'
import StatsView from './StatsView'

type Props = {
  games: GameWithParticipants[]
  players: Player[]
  stats: PlayerStats[]
}

type Tab = 'history' | 'record' | 'players' | 'stats'

const WOOD = 'linear-gradient(180deg, #0f1f14 0%, #1a2e1e 100%)'

export default function TabView({ games, players, stats }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('history')
  const [recordSuccess, setRecordSuccess] = useState(false)

  function handleRecordSuccess() {
    setRecordSuccess(true)
    setTimeout(() => { setRecordSuccess(false); setActiveTab('history') }, 1400)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pb-24">

        {activeTab === 'history' && (
          <div className="px-4 py-4 space-y-3">
            {games.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🎲</div>
                <p className="font-bold text-lg mb-1" style={{ color: '#c9a84c' }}>記録なし</p>
                <p className="text-sm mb-5" style={{ color: '#8ab090' }}>まだゲームが記録されていません</p>
                <button
                  onClick={() => setActiveTab('record')}
                  className="btn-gold px-6 py-3 rounded-xl text-sm"
                >
                  最初のゲームを記録する →
                </button>
              </div>
            ) : (
              games.map((game) => <GameCard key={game.id} game={game} />)
            )}
          </div>
        )}

        {activeTab === 'record' && (
          <div className="px-4 py-4">
            {recordSuccess ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🎉</div>
                <p className="text-xl font-bold" style={{ color: '#f0d060' }}>記録しました！</p>
                <p className="text-sm mt-2" style={{ color: '#8ab090' }}>履歴タブで確認できます</p>
              </div>
            ) : (
              <RecordGameForm players={players} onSuccess={handleRecordSuccess} />
            )}
          </div>
        )}

        {activeTab === 'players' && (
          <div className="px-4 py-4 space-y-4">
            <AddPlayerForm />
            {stats.length > 0 && (
              <div className="card p-0 overflow-hidden">
                <div className="px-4 py-3" style={{ background: 'linear-gradient(180deg, #2a1a0a 0%, #1e1206 100%)', borderBottom: '1px solid #c9a84c' }}>
                  <h3 className="font-bold text-sm tracking-wide" style={{ color: '#f0d060' }}>プレイヤー一覧</h3>
                </div>
                <div>
                  {stats.map((player, i) => (
                    <div
                      key={player.id}
                      className="flex items-center gap-3 px-4 py-3"
                      style={{ borderBottom: i < stats.length - 1 ? '1px solid #e5d5a0' : 'none' }}
                    >
                      <PlayerAvatar player={player} size="md" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate" style={{ color: '#1a0a00' }}>{player.name}</p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <span className="text-xs" style={{ color: '#9d7d3a' }}>{player.games}試合</span>
                          <span className="text-xs font-bold" style={{ color: '#d4a017' }}>🥇 {player.wins}勝</span>
                          {player.games > 0 && (
                            <span className="text-xs" style={{ color: '#9d7d3a' }}>勝率 {Math.round(player.winRate * 100)}%</span>
                          )}
                          {player.totalPoints !== 0 && (
                            <span className="text-xs font-medium" style={{ color: '#4c1d95' }}>{player.totalPoints.toLocaleString()}pt</span>
                          )}
                          {player.totalAmount !== 0 && (
                            <span className="text-xs font-medium" style={{ color: player.totalAmount >= 0 ? '#065f46' : '#991b1b' }}>
                              {player.totalAmount >= 0 ? '' : '-'}¥{Math.abs(player.totalAmount).toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <DeletePlayerButton playerId={player.id} />
                    </div>
                  ))}
                </div>
              </div>
            )}
            {stats.length === 0 && (
              <div className="text-center py-8">
                <p className="text-sm" style={{ color: '#8ab090' }}>プレイヤーを追加してください</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="px-4 py-4">
            <StatsView stats={stats} />
          </div>
        )}
      </div>

      {/* ダークウッドナビ */}
      <nav
        className="fixed bottom-0 left-0 right-0 safe-area-pb z-10"
        style={{ background: WOOD, borderTop: '2px solid #c9a84c', boxShadow: '0 -4px 16px rgba(0,0,0,0.5)' }}
      >
        <div className="max-w-lg mx-auto flex">
          <NavBtn label="履歴" active={activeTab === 'history'} onClick={() => setActiveTab('history')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            }
          />
          <NavBtn label="記録" active={activeTab === 'record'} onClick={() => setActiveTab('record')} primary
            icon={
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }
          />
          <NavBtn label="統計" active={activeTab === 'stats'} onClick={() => setActiveTab('stats')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            }
          />
          <NavBtn label="プレイヤー" active={activeTab === 'players'} onClick={() => setActiveTab('players')}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
          />
        </div>
      </nav>
    </div>
  )
}

type NavBtnProps = {
  label: string
  icon: React.ReactNode
  active: boolean
  onClick: () => void
  primary?: boolean
}

function NavBtn({ label, icon, active, onClick, primary }: NavBtnProps) {
  if (primary) {
    return (
      <button onClick={onClick} className="flex-1 flex flex-col items-center py-2 gap-0.5">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center transition-all"
          style={active
            ? { background: 'linear-gradient(180deg, #e8b84b 0%, #c4870a 100%)', color: '#1a0a00', boxShadow: '0 0 16px rgba(200,160,0,0.5), 0 3px 0 #7a5200', transform: 'scale(1.1)' }
            : { background: '#2a1a0a', color: '#c9a84c', border: '1.5px solid #c9a84c' }
          }
        >
          {icon}
        </div>
        <span className="text-xs font-bold" style={{ color: active ? '#f0d060' : '#6b5a3e' }}>{label}</span>
      </button>
    )
  }
  return (
    <button onClick={onClick} className="flex-1 flex flex-col items-center py-2 gap-0.5">
      <div style={{ color: active ? '#f0d060' : '#6b5a3e', transition: 'color 0.15s' }}>{icon}</div>
      <span className="text-xs font-medium" style={{ color: active ? '#f0d060' : '#6b5a3e' }}>{label}</span>
      {active && <div className="w-4 h-0.5 rounded-full mt-0.5" style={{ background: '#c9a84c' }} />}
    </button>
  )
}
