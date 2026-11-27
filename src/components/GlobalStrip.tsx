import { useEffect, useState } from 'react'
import { fetchGlobal, type GlobalData } from '../api/coingecko'
import { formatInt, formatPct, formatUsd, pctClass } from '../utils/format'

export function GlobalStrip() {
  const [data, setData] = useState<GlobalData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      if (document.hidden) return
      try {
        const next = await fetchGlobal()
        if (!cancelled) {
          setData(next)
          setError(null)
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : '加载失败')
      }
    }
    const start = window.setTimeout(() => void load(), 2500)
    const id = window.setInterval(() => void load(), 120000)
    return () => {
      cancelled = true
      window.clearTimeout(start)
      window.clearInterval(id)
    }
  }, [])

  const g = data?.data

  if (!g) {
    return (
      <div className="global-strip">
        <span>{error ? '顶部全局数据暂缓' : '连接数据源…'}</span>
      </div>
    )
  }

  return (
    <div className="global-strip">
      <span>
        币种: <strong>{formatInt(g.active_cryptocurrencies)}</strong>
      </span>
      <span>
        交易所: <strong>{formatInt(g.markets)}</strong>
      </span>
      <span>
        总市值: <strong>{formatUsd(g.total_market_cap.usd)}</strong>{' '}
        <span className={pctClass(g.market_cap_change_percentage_24h_usd)}>
          {formatPct(g.market_cap_change_percentage_24h_usd)}
        </span>
      </span>
      <span>
        24h 量: <strong>{formatUsd(g.total_volume.usd)}</strong>
      </span>
      <span>
        BTC: <strong>{(g.market_cap_percentage.btc ?? 0).toFixed(1)}%</strong>
      </span>
      <span>
        ETH: <strong>{(g.market_cap_percentage.eth ?? 0).toFixed(1)}%</strong>
      </span>
    </div>
  )
}
