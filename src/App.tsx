import { useEffect, useState } from 'react'
import { ApiDocsView } from './components/ApiDocsView'
import { CardsView } from './components/CardsView'
import { CategoriesView } from './components/CategoriesView'
import { CryptoBackground } from './components/CryptoBackground'
import { ExchangesView } from './components/ExchangesView'
import { GlobalStrip } from './components/GlobalStrip'
import { LearnView } from './components/LearnView'
import { MarketsView } from './components/MarketsView'
import { ProductsView, type AppTab } from './components/ProductsView'
import { SearchBox } from './components/SearchBox'

const BOTTOM_TABS: { id: AppTab; label: string; icon: string }[] = [
  { id: 'markets', label: '行情', icon: '◈' },
  { id: 'exchanges', label: '交易所', icon: '⬡' },
  { id: 'rwa', label: 'RWA', icon: '◎' },
  { id: 'learn', label: '学堂', icon: '◉' },
  { id: 'products', label: '更多', icon: '☰' },
]

const MORE_LINKS: { id: AppTab; label: string }[] = [
  { id: 'products', label: '产品中心' },
  { id: 'api', label: 'API 文档' },
  { id: 'cards', label: '加密卡' },
  { id: 'learn', label: '了解更多' },
]

export default function App() {
  const [tab, setTab] = useState<AppTab>('markets')
  const [highlightId, setHighlightId] = useState<string | null>(null)
  const [moreOpen, setMoreOpen] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setMoreOpen(false)
  }, [tab])

  useEffect(() => {
    if (highlightId && tab === 'markets') {
      const t = window.setTimeout(() => {
        document.getElementById(`coin-${highlightId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 400)
      return () => window.clearTimeout(t)
    }
  }, [highlightId, tab])

  const bottomActive = (id: AppTab) => {
    if (id === 'products') return tab === 'products' || tab === 'api' || tab === 'cards'
    return tab === id
  }

  return (
    <div className="device-stage">
      <div className="device-meta">
        <span>iPhone 17 Pro Max</span>
        <span>440 × 956</span>
      </div>

      <div className="phone-frame">
        <div className="phone-frame__notch" aria-hidden />
        <div className="phone-shell app-shell">
          <CryptoBackground />

          <header className="topbar mobile-topbar">
            <div className="mobile-topbar__row">
              <button type="button" className="brand brand-btn" onClick={() => setTab('markets')}>
                <span className="brand__mark">币势</span>
                <span className="brand__tag">ORBIT</span>
              </button>
              <span className="live-pill">
                <span className="live-pill__dot" />
                LIVE
              </span>
            </div>
            <GlobalStrip />
            <div className="mobile-search">
              <SearchBox
                onSelect={(id) => {
                  setHighlightId(id)
                  setTab('markets')
                }}
              />
            </div>
          </header>

          <main className="main mobile-main">
            {tab === 'markets' && <MarketsView highlightId={highlightId} />}
            {tab === 'exchanges' && <ExchangesView />}
            {tab === 'rwa' && <CategoriesView mode="rwa" />}
            {tab === 'learn' && <LearnView />}
            {tab === 'products' && <ProductsView onNavigate={setTab} />}
            {tab === 'api' && <ApiDocsView />}
            {tab === 'cards' && <CardsView />}

            <p className="footer-note">
              币势 ORBIT · OKX / CoinGecko · 非投资建议
            </p>
          </main>

          {moreOpen && (
            <div className="more-sheet" role="dialog" aria-label="更多功能">
              <div className="more-sheet__backdrop" onClick={() => setMoreOpen(false)} />
              <div className="more-sheet__panel">
                <div className="more-sheet__handle" />
                <h3>更多</h3>
                {MORE_LINKS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`more-sheet__item ${tab === item.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setTab(item.id)
                      setMoreOpen(false)
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <nav className="bottom-nav" aria-label="主导航">
            {BOTTOM_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`bottom-nav__item ${bottomActive(t.id) ? 'is-active' : ''}`}
                onClick={() => {
                  if (t.id === 'products') {
                    setMoreOpen((v) => !v)
                    return
                  }
                  setTab(t.id)
                }}
              >
                <span className="bottom-nav__icon">{t.icon}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="phone-frame__home" aria-hidden />
      </div>
    </div>
  )
}
