import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  fetchMarketsReliable,
  readMarketsCache,
  type CoinMarket,
} from '../api/coingecko'
import { formatInt, formatPct, formatUsd, pctClass } from '../utils/format'
import { AdCarousel } from './AdCarousel'
import { Sparkline } from './Sparkline'

type Filter = 'all' | 'gainers' | 'losers'

const REFRESH_MS = 20000

export function MarketsView({ highlightId }: { highlightId?: string | null }) {
  const cached = useMemo(() => readMarketsCache(), [])
  const [markets, setMarkets] = useState<CoinMarket[] | null>(cached)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(!cached)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(cached ? new Date() : null)
  const [sourceNote, setSourceNote] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [page, setPage] = useState(1)
  const inflightRef = useRef(false)

  const load = useCallback(async (silent = false) => {
    if (inflightRef.current) return
    if (typeof document !== 'undefined' && document.hidden && silent) return

    inflightRef.current = true
    if (!silent && !markets) {
      setLoading(true)
      setError(null)
    }

    try {
      const marketRows = await fetchMarketsReliable(1, 40)
      startTransition(() => {
        setMarkets(marketRows)
        setUpdatedAt(new Date())
        setLoading(false)
        setError(null)
        const src = marketRows[0]?._source
        setSourceNote(src ? `${src.toUpperCase()} · ${REFRESH_MS / 1000}s 刷新` : '')
      })
    } catch (e) {
      if (!markets) setError(e instanceof Error ? e.message : '加载失败')
      setLoading(false)
    } finally {
      inflightRef.current = false
    }
  }, [markets])

  useEffect(() => {
    void load(Boolean(cached))
    const id = window.setInterval(() => void load(true), REFRESH_MS)
    const onVis = () => {
      if (!document.hidden) void load(true)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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

  const okxVolume = useMemo(
    () => (markets ?? []).reduce((sum, c) => sum + (c.total_volume || 0), 0),
    [markets],
  )
  const btc = useMemo(() => (markets ?? []).find((c) => c.symbol === 'btc'), [markets])
  const eth = useMemo(() => (markets ?? []).find((c) => c.symbol === 'eth'), [markets])
  const totalMcap = useMemo(
    () => (markets ?? []).reduce((sum, c) => sum + (c.market_cap || 0), 0),
    [markets],
  )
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
      <AdCarousel />

      <p className="markets-status">
        行情约每 {REFRESH_MS / 1000} 秒刷新
        {updatedAt ? ` · ${updatedAt.toLocaleTimeString()}` : ''}
        {sourceNote ? ` · ${sourceNote}` : ''}
      </p>

      <div className="stats-row stats-row--compact">
        <div className="stat">
          <div className="stat__label">{totalMcap > 0 ? '榜内总市值' : 'BTC 现价'}</div>
          <div className="stat__value">{totalMcap > 0 ? formatUsd(totalMcap) : formatUsd(btc?.current_price)}</div>
        </div>
        <div className="stat">
          <div className="stat__label">24h 成交额</div>
          <div className="stat__value">{formatUsd(okxVolume)}</div>
        </div>
        <div className="stat">
          <div className="stat__label">BTC / ETH</div>
          <div className="stat__value" style={{ fontSize: '0.95rem' }}>
            {formatUsd(btc?.current_price)} / {formatUsd(eth?.current_price)}
          </div>
        </div>
        <div className="stat">
          <div className="stat__label">币种</div>
          <div className="stat__value">{formatInt(markets?.length)}</div>
        </div>
      </div>

      <div className="panels">
        <div className="panel">
          <div className="panel__head">
            <h2>🚀 涨幅榜</h2>
          </div>
          <div className="panel__body">
            {gainers.length === 0 && <div className="state" style={{ padding: '1rem' }}>暂无涨幅数据</div>}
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
        <div className="panel">
          <div className="panel__head">
            <h2>⚡ 快速刷新</h2>
          </div>
          <div className="panel__body" style={{ padding: '0.85rem' }}>
            <p className="muted" style={{ marginTop: 0, lineHeight: 1.6 }}>
              已开启多源竞速（Binance / CoinCap / OKX），并缓存上次行情，打开即可先看旧数据再秒更。
            </p>
            <button type="button" className="btn-primary" onClick={() => void load(false)}>
              立即刷新
            </button>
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
          刷新
        </button>
      </div>

      <div className="table-wrap">
        <table className="markets">
          <thead>
            <tr>
              <th>#</th>
              <th>币种</th>
              <th>价格</th>
              <th>24h</th>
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
                  <td className={`mono num ${pctClass(c.price_change_percentage_24h_in_currency)}`}>
                    {formatPct(c.price_change_percentage_24h_in_currency)}
                  </td>
                  <td className="mono num">{formatUsd(c.total_volume, 0)}</td>
                  <td className="mono num">{formatUsd(c.market_cap, 0)}</td>
                  <td>
                    <Sparkline prices={c.sparkline_in_7d?.price} up={(d7 ?? c.price_change_percentage_24h_in_currency ?? 0) >= 0} />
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
