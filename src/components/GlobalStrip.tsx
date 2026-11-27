import { useEffect, useState } from 'react'
import { fetchMarketsFromBinance, readMarketsCache, type CoinMarket } from '../api/coingecko'
import { formatPct, formatUsd, pctClass } from '../utils/format'

function pick(rows: CoinMarket[] | null) {
  if (!rows?.length) return null
  const btc = rows.find((c) => c.symbol === 'btc')
  const eth = rows.find((c) => c.symbol === 'eth')
  const vol = rows.reduce((s, c) => s + (c.total_volume || 0), 0)
  return { btc, eth, vol, n: rows.length }
}

export function GlobalStrip() {
  const [rows, setRows] = useState<CoinMarket[] | null>(() => readMarketsCache())

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      if (document.hidden) return
      try {
        const next = await fetchMarketsFromBinance()
        if (!cancelled) setRows(next)
      } catch {
        // 保留缓存，不阻塞页面
      }
    }
    void load()
    const id = window.setInterval(() => void load(), 30000)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [])

  const s = pick(rows)

  if (!s) {
    return (
      <div className="global-strip">
        <span>实时行情加载中…</span>
      </div>
    )
  }

  return (
    <div className="global-strip">
      <span>
        BTC: <strong>{formatUsd(s.btc?.current_price)}</strong>{' '}
        <span className={pctClass(s.btc?.price_change_percentage_24h_in_currency)}>
          {formatPct(s.btc?.price_change_percentage_24h_in_currency)}
        </span>
      </span>
      <span>
        ETH: <strong>{formatUsd(s.eth?.current_price)}</strong>{' '}
        <span className={pctClass(s.eth?.price_change_percentage_24h_in_currency)}>
          {formatPct(s.eth?.price_change_percentage_24h_in_currency)}
        </span>
      </span>
      <span>
        榜内量: <strong>{formatUsd(s.vol)}</strong>
      </span>
      <span>
        币种: <strong>{s.n}</strong>
      </span>
    </div>
  )
}
