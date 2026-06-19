import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })

export const metadata: Metadata = {
  title: 'ボードゲーム記録',
  description: 'ボードゲームの勝敗を記録するアプリ',
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#1b3d26',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={geist.variable}>
      <body className="min-h-svh">
        <div className="max-w-lg mx-auto min-h-svh flex flex-col">
          <header
            className="sticky top-0 z-10 px-4 py-3.5"
            style={{
              background: 'linear-gradient(180deg, #0f1f14 0%, #1a2e1e 100%)',
              borderBottom: '2px solid #c9a84c',
              boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
            }}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">🎲</span>
              <div>
                <h1 className="text-lg font-bold tracking-widest uppercase gold-text">
                  Board Game
                </h1>
                <p className="text-xs -mt-0.5" style={{ color: '#8a9e8e' }}>
                  勝敗・ポイント記録
                </p>
              </div>
              <div className="ml-auto flex gap-2 text-sm" style={{ color: '#c9a84c', opacity: 0.5 }}>
                <span>♠</span><span>♥</span><span>♦</span><span>♣</span>
              </div>
            </div>
          </header>
          <main className="flex-1 flex flex-col">{children}</main>
        </div>
      </body>
    </html>
  )
}
