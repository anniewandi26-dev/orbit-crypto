import { AdCarousel } from './AdCarousel'
import { fetchExchanges } from '../api/coingecko'
import { usePolling } from '../hooks/usePolling'
import { formatUsd } from '../utils/format'

export function ExchangesView() {
  const { data, error, loading, refreshing, updatedAt, reload } = usePolling(
    () => fetchExchanges(1, 50),
    { intervalMs: 60000 },
  )

  return (
    <>
      <AdCarousel />

      <section className="hero">
        <h1>交易所</h1>
        <p>
          按信任分与 24h BTC 成交量排序的全球交易所榜单，约每分钟自动更新
          {updatedAt ? ` · ${updatedAt.toLocaleTimeString()}` : ''}
          {refreshing ? ' · 刷新中' : ''}
        </p>
      </section>

      <div className="toolbar">
        <button type="button" className="ghost-btn" onClick={() => reload()}>
          立即刷新
        </button>
      </div>

      {loading && !data && <div className="state">正在加载交易所…</div>}
      {error && !data && <div className="state state--error">{error}</div>}

      {data && (
        <div className="table-wrap">
          <table className="markets">
            <thead>
              <tr>
                <th>#</th>
                <th>交易所</th>
                <th>信任分</th>
                <th>成立年份</th>
                <th>国家/地区</th>
                <th>24h 成交量 (BTC)</th>
              </tr>
            </thead>
            <tbody>
              {data.map((ex) => (
                <tr key={ex.id}>
                  <td className="mono">{ex.trust_score_rank}</td>
                  <td>
                    <div className="coin-cell">
                      <img className="coin-icon" src={ex.image} alt="" loading="lazy" />
                      <div>
                        <strong>{ex.name}</strong>
                      </div>
                    </div>
                  </td>
                  <td className="mono">{ex.trust_score}/10</td>
                  <td className="mono">{ex.year_established ?? '—'}</td>
                  <td>{ex.country ?? '—'}</td>
                  <td className="mono">{formatUsd(ex.trade_volume_24h_btc, 2).replace('$', '')} BTC</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
