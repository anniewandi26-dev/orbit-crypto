import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchCategories, fetchMarkets, type Category, type CoinMarket } from '../api/coingecko'
import { usePolling } from '../hooks/usePolling'
import { formatPct, formatUsd, pctClass } from '../utils/format'
import { AdCarousel } from './AdCarousel'
import { Sparkline } from './Sparkline'

const RWA_ID = 'real-world-assets-rwa'

export function CategoriesView({ mode, compact }: { mode: 'categories' | 'rwa'; compact?: boolean }) {
  const cats = usePolling(fetchCategories, { intervalMs: 120000 })
  const [selected, setSelected] = useState<string | null>(mode === 'rwa' ? RWA_ID : null)
  const activeId = mode === 'rwa' ? RWA_ID : selected

  const [rows, setRows] = useState<CoinMarket[] | null>(null)
  const [mError, setMError] = useState<string | null>(null)
  const [mLoading, setMLoading] = useState(false)
  const [mUpdated, setMUpdated] = useState<Date | null>(null)

  const loadMarkets = useCallback(async (category: string | null) => {
    setMLoading(true)
    setMError(null)
    try {
      const data = await fetchMarkets(1, 50, category || undefined)
      setRows(data)
      setMUpdated(new Date())
    } catch (e) {
      setMError(e instanceof Error ? e.message : '加载失败')
    } finally {
      setMLoading(false)
    }
  }, [])

  useEffect(() => {
    if (mode === 'rwa' || activeId) {
      void loadMarkets(activeId)
      const id = window.setInterval(() => void loadMarkets(activeId), 30000)
      return () => window.clearInterval(id)
    }
    setRows(null)
  }, [activeId, loadMarkets, mode])

  const filteredCats = useMemo(() => {
    const list = cats.data ?? []
    if (mode === 'rwa') return list.filter((c) => c.id.includes('real-world') || /rwa/i.test(c.name))
    return list.slice(0, 36)
  }, [cats.data, mode])

  if (mode === 'rwa') {
    return (
      <>
        <AdCarousel />

        <section className="hero">
          <h1>真实世界资产 RWA</h1>
          <p>
            追踪代币化国债、房地产、信用等链上真实世界资产类别行情，自动刷新
            {mUpdated ? ` · ${mUpdated.toLocaleTimeString()}` : ''}
          </p>
        </section>
        {mLoading && !rows ? (
          <div className="state">加载 RWA 行情…</div>
        ) : mError && !rows ? (
          <div className="state state--error">{mError}</div>
        ) : (
          <MarketMiniTable rows={rows ?? []} />
        )}
        {filteredCats.length > 0 && (
          <>
            <h2 style={{ fontFamily: 'var(--font-display)', marginTop: '1.5rem' }}>相关分类</h2>
            <CategoryGrid cats={filteredCats} onSelect={setSelected} active={activeId} />
          </>
        )}
      </>
    )
  }

  return (
    <>
      {!compact && (
        <section className="hero">
          <h1>了解更多 · 板块分类</h1>
          <p>按赛道查看市值与 24h 变化，点击分类可下钻到币种列表。</p>
        </section>
      )}

      {cats.loading && !cats.data ? (
        <div className="state">加载分类…</div>
      ) : cats.error && !cats.data ? (
        <div className="state state--error">{cats.error}</div>
      ) : (
        <CategoryGrid
          cats={filteredCats}
          active={activeId}
          onSelect={(id) => setSelected((cur) => (cur === id ? null : id))}
        />
      )}

      {activeId && (
        <>
          <div className="toolbar" style={{ marginTop: '1rem' }}>
            <span style={{ color: 'var(--muted)' }}>当前分类：{activeId}</span>
            <button type="button" className="ghost-btn" onClick={() => setSelected(null)}>
              清除
            </button>
          </div>
          {mLoading && !rows ? (
            <div className="state">加载币种…</div>
          ) : mError && !rows ? (
            <div className="state state--error">{mError}</div>
          ) : (
            <MarketMiniTable rows={rows ?? []} />
          )}
        </>
      )}
    </>
  )
}

function CategoryGrid({
  cats,
  onSelect,
  active,
}: {
  cats: Category[]
  onSelect: (id: string) => void
  active: string | null
}) {
  return (
    <div className="cat-grid">
      {cats.map((c) => (
        <button
          key={c.id}
          type="button"
          className="cat-card"
          style={active === c.id ? { borderColor: 'var(--accent)' } : undefined}
          onClick={() => onSelect(c.id)}
        >
          <h3>{c.name}</h3>
          <div className="mono">{formatUsd(c.market_cap, 0)}</div>
          <div className={pctClass(c.market_cap_change_24h)}>{formatPct(c.market_cap_change_24h)} 24h</div>
          <div className="coins">
            {(c.top_3_coins ?? []).slice(0, 3).map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        </button>
      ))}
    </div>
  )
}

function MarketMiniTable({ rows }: { rows: CoinMarket[] }) {
  return (
    <div className="table-wrap">
      <table className="markets">
        <thead>
          <tr>
            <th>#</th>
            <th>币种</th>
            <th>价格</th>
            <th>24h</th>
            <th>市值</th>
            <th>近 7 日</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => {
            const d7 = c.price_change_percentage_7d_in_currency
            return (
              <tr key={c.id}>
                <td className="mono">{c.market_cap_rank}</td>
                <td>
                  <div className="coin-cell">
                    <img className="coin-icon" src={c.image} alt="" />
                    <strong>{c.name}</strong>
                  </div>
                </td>
                <td className="mono">{formatUsd(c.current_price)}</td>
                <td className={`mono ${pctClass(c.price_change_percentage_24h_in_currency)}`}>
                  {formatPct(c.price_change_percentage_24h_in_currency)}
                </td>
                <td className="mono">{formatUsd(c.market_cap, 0)}</td>
                <td>
                  <Sparkline prices={c.sparkline_in_7d?.price} up={(d7 ?? 0) >= 0} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
