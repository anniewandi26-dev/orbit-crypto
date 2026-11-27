import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  fetchGlobal,
  fetchMarketsReliable,
  fetchTrending,
  tryEnrichFromCoinGecko,
  type CoinMarket,
  type GlobalData,
  type TrendingResponse,
} from '../api/coingecko'
import { formatInt, formatPct, formatUsd, pctClass } from '../utils/format'
import { Sparkline } from './Sparkline'

type Filter = 'all' | 'gainers' | 'losers'

export function MarketsView({ highlightId }: { highlightId?: string | null }) {
  const [markets, setMarkets] = useState<CoinMarket[] | null>(null)
  const [global, setGlobal] = useState<GlobalData | null>(null)
  const [trending, setTrending] = useState<TrendingResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const [sourceNote, setSourceNote] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [page, setPage] = useState(1)
  const inflightRef = useRef(false)
  const enrichedOnceRef = useRef(false)

  const load = useCallback(async (silent = false) => {
    if (inflightRef.current) return
    if (typeof document !== 'undefined' && document.hidden && silent) return

    inflightRef.current = true
    if (!silent) {
      setLoading(true)
      setError(null)
    }

    try {
      const marketRows = await fetchMarketsReliable(1, 60)
      startTransition(() => {
        setMarkets(marketRows)
        setUpdatedAt(new Date())
        setLoading(false)
        const src = marketRows[0]?._source
        setSourceNote(src && src !== 'coingecko' ? `当前为 ${src.toUpperCase()} 实时行情` : '')
      })

      // 仅首次补充 CoinGecko，避免每次刷新都卡顿
      if (!enrichedOnceRef.current && !silent) {
        enrichedOnceRef.current = true
        void (async () => {
          const enriched = await tryEnrichFromCoinGecko()
          if (enriched?.length) {
            startTransition(() => {
              setMarkets(enriched)
              setSourceNote('')
              setUpdatedAt(new Date())
            })
          }
          const [g, t] = await Promise.allSettled([fetchGlobal(), fetchTrending()])
          startTransition(() => {
            if (g.status === 'fulfilled') setGlobal(g.value)
            if (t.status === 'fulfilled') setTrending(t.value)
          })
        })()
      }
    } catch (e) {
      if (!silent) setError(e instanceof Error ? e.message : '加载失败')
      setLoading(false)
    } finally {
      inflightRef.current = false
    }
  }, [])

  useEffect(() => {
    void load(false)
    const id = window.setInterval(() => void load(true), 75000)
    const onVis = () => {
      if (!document.hidden) void load(true)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [load])

  const filtered = useMemo(() => {
    const list = markets ?? []
    if (filter === 'gainers') {
      return [...list].sort(
        (a, b) =>
          (b.price_change_percentage_24h_in_currency ?? -Infinity) -
          (a.price_change_percentage_24h_in_currency ?? -Infinity),
      )
    }
    if (filter === 'losers') {
      return [...list].sort(
        (a, b) =>
          (a.price_change_percentage_24h_in_currency ?? Infinity) -
          (b.price_change_percentage_24h_in_currency ?? Infinity),
      )
    }
    return list
  }, [markets, filter])

  const pageSize = 20
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const pageRows = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page],
  )

  const g = global?.data
  const okxVolume = useMemo(
    () => (markets ?? []).reduce((sum, c) => sum + (c.total_volume || 0), 0),
    [markets],
  )
  const btc = useMemo(() => (markets ?? []).find((c) => c.symbol === 'btc'), [markets])
  const eth = useMemo(() => (markets ?? []).find((c) => c.symbol === 'eth'), [markets])
  const gainers = useMemo(
    () =>
      [...(markets ?? [])]
        .filter((c) => (c.price_change_percentage_24h_in_currency ?? 0) > 0)
        .sort(
          (a, b) =>
            (b.price_change_percentage_24h_in_currency ?? 0) -
            (a.price_change_percentage_24h_in_currency ?? 0),
        )
        .slice(0, 5),
    [markets],
  )

  if (loading && !markets) {
    return <div className="state">正在拉取实时行情…</div>
  }

  if (error && !markets) {
    return (
      <div className="state state--error">
        <p>{error}</p>
        <button type="button" className="ghost-btn" onClick={() => void load(false)} style={{ marginTop: '0.75rem' }}>
          重试
        </button>
      </div>
    )
  }

  return (
    <>
      <section className="hero">
        <h1>加密货币实时走势</h1>
        <p>
          约每 75 秒自动刷新
          {updatedAt ? ` · 上次更新 ${updatedAt.toLocaleTimeString()}` : ''}
          {sourceNote ? ` · ${sourceNote}` : ''}
        </p>
      </section>

      <div className="stats-row">
        <div className="stat">
          <div className="stat__label">全球总市值</div>
          <div className="stat__value">{formatUsd(g?.total_market_cap.usd)}</div>
          <div className={pctClass(g?.market_cap_change_percentage_24h_usd)}>
            {formatPct(g?.market_cap_change_percentage_24h_usd)} 24h
          </div>
        </div>
        <div className="stat">
          <div className="stat__label">{g ? '24h 成交量' : '榜内 24h 成交额'}</div>
          <div className="stat__value">{formatUsd(g?.total_volume.usd ?? okxVolume)}</div>
        </div>
        <div className="stat">
          <div className="stat__label">{g ? 'BTC / ETH 占比' : 'BTC / ETH 现价'}</div>
          <div className="stat__value">
            {g
              ? `${(g.market_cap_percentage.btc ?? 0).toFixed(1)}% / ${(g.market_cap_percentage.eth ?? 0).toFixed(1)}%`
              : `${formatUsd(btc?.current_price)} / ${formatUsd(eth?.current_price)}`}
          </div>
        </div>
        <div className="stat">
          <div className="stat__label">{g ? '币种 / 交易所' : '当前榜内币种'}</div>
          <div className="stat__value">
            {g
              ? `${formatInt(g.active_cryptocurrencies)} / ${formatInt(g.markets)}`
              : formatInt(markets?.length)}
          </div>
        </div>
      </div>

      <div className="panels">
        <div className="panel">
          <div className="panel__head">
            <h2>🔥 热门趋势</h2>
          </div>
          <div className="panel__body">
            {(trending?.coins ?? []).length === 0 && (
              <div className="state" style={{ padding: '1rem' }}>热门数据暂不可用</div>
            )}
            {(trending?.coins ?? []).slice(0, 5).map(({ item }) => {
              const ch = item.data?.price_change_percentage_24h?.usd
              return (
                <div className="list-row" key={item.id}>
                  <img className="coin-icon" src={item.small || item.thumb} alt="" loading="lazy" />
                  <div className="coin-meta">
                    <strong>{item.name}</strong>
                    <span>{item.symbol}</span>
                  </div>
                  <div className={`mono ${pctClass(ch)}`}>{formatPct(ch)}</div>
                </div>
              )
            })}
          </div>
        </div>
        <div className="panel">
          <div className="panel__head">
            <h2>🚀 涨幅榜</h2>
          </div>
          <div className="panel__body">
            {gainers.map((c) => (
              <div className="list-row" key={c.id}>
                <img
                  className="coin-icon"
                  src={c.image}
                  alt=""
                  loading="lazy"
                  onError={(e) => {
                    ;(e.target as HTMLImageElement).style.visibility = 'hidden'
                  }}
                />
                <div className="coin-meta">
                  <strong>{c.name}</strong>
                  <span>{c.symbol}</span>
                </div>
                <div className="mono pct-up">{formatPct(c.price_change_percentage_24h_in_currency)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="toolbar">
        <button type="button" className={`chip ${filter === 'all' ? 'is-active' : ''}`} onClick={() => { setFilter('all'); setPage(1) }}>
          全部
        </button>
        <button type="button" className={`chip ${filter === 'gainers' ? 'is-active' : ''}`} onClick={() => { setFilter('gainers'); setPage(1) }}>
          涨幅
        </button>
        <button type="button" className={`chip ${filter === 'losers' ? 'is-active' : ''}`} onClick={() => { setFilter('losers'); setPage(1) }}>
          跌幅
        </button>
        <button type="button" className="ghost-btn" onClick={() => void load(false)}>
          立即刷新
        </button>
      </div>

      <div className="table-wrap">
        <table className="markets">
          <thead>
            <tr>
              <th>#</th>
              <th>币种</th>
              <th>价格</th>
              <th>1h</th>
              <th>24h</th>
              <th>7d</th>
              <th>24h 成交量</th>
              <th>总市值</th>
              <th>近 7 日</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((c) => {
              const d7 = c.price_change_percentage_7d_in_currency
              const highlighted = highlightId === c.id
              return (
                <tr
                  key={c.id}
                  id={`coin-${c.id}`}
                  className="market-row"
                  style={highlighted ? { background: 'rgba(94, 234, 212, 0.16)' } : undefined}
                >
                  <td className="mono">{c.market_cap_rank}</td>
                  <td>
                    <div className="coin-cell">
                      <img
                        className="coin-icon"
                        src={c.image}
                        alt=""
                        loading="lazy"
                        onError={(e) => {
                          ;(e.target as HTMLImageElement).style.visibility = 'hidden'
                        }}
                      />
                      <div>
                        <strong>{c.name}</strong>{' '}
                        <span className="symbol-tag">{c.symbol}</span>
                      </div>
                    </div>
                  </td>
                  <td className="mono num">{formatUsd(c.current_price)}</td>
                  <td className={`mono num ${pctClass(c.price_change_percentage_1h_in_currency)}`}>
                    {formatPct(c.price_change_percentage_1h_in_currency)}
                  </td>
                  <td className={`mono num ${pctClass(c.price_change_percentage_24h_in_currency)}`}>
                    {formatPct(c.price_change_percentage_24h_in_currency)}
                  </td>
                  <td className={`mono num ${pctClass(d7)}`}>{formatPct(d7)}</td>
                  <td className="mono num">{formatUsd(c.total_volume, 0)}</td>
                  <td className="mono num">{formatUsd(c.market_cap, 0)}</td>
                  <td>
                    <Sparkline prices={c.sparkline_in_7d?.price} up={(d7 ?? 0) >= 0} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="toolbar" style={{ marginTop: '0.85rem', justifyContent: 'center' }}>
        <button type="button" className="ghost-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          上一页
        </button>
        <span className="mono page-indicator">
          {page} / {pageCount}
        </span>
        <button type="button" className="ghost-btn" disabled={page >= pageCount} onClick={() => setPage((p) => p + 1)}>
          下一页
        </button>
      </div>
    </>
  )
}
