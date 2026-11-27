import { useState } from 'react'

const PLANS = [
  { name: 'Local Dev', price: '免费', qps: '适合本机', note: 'Vite 代理 + 公开接口，有限流' },
  { name: 'Demo', price: '官方免费档', qps: '约 30 次/分', note: '申请 CoinGecko Demo Key' },
  { name: 'Pro', price: '按官方定价', qps: '更高配额', note: '历史 K 线 / 更高频刷新' },
]

const ENDPOINTS = [
  { method: 'GET', path: '/api/cg/global', desc: '全球市值、成交量、BTC/ETH 占比' },
  { method: 'GET', path: '/api/cg/coins/markets', desc: '币种排行、涨跌幅、迷你走势' },
  { method: 'GET', path: '/api/cg/exchanges', desc: '交易所信任分与成交量' },
  { method: 'GET', path: '/api/cg/search/trending', desc: '热门搜索趋势' },
  { method: 'GET', path: '/api/cg/coins/categories', desc: '板块分类市值' },
  { method: 'GET', path: '/api/okx/api/v5/market/tickers?instType=SPOT', desc: 'OKX 现货兜底行情' },
]

const SAMPLE = `// 浏览器内示例：读取全球数据
const res = await fetch('/api/cg/global')
if (!res.ok) throw new Error(res.statusText)
const json = await res.json()
console.log(json.data.total_market_cap.usd)`

export function ApiDocsView() {
  const [copied, setCopied] = useState(false)
  const [ping, setPing] = useState<string>('尚未测试')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  const testPing = async () => {
    setPing('测试中…')
    try {
      const r = await fetch('/api/cg/ping')
      const j = await r.json()
      setPing(r.ok ? `成功：${JSON.stringify(j)}` : `失败 HTTP ${r.status}`)
    } catch (e) {
      setPing(e instanceof Error ? e.message : '失败')
    }
  }

  return (
    <>
      <section className="hero">
        <h1>Orbit Data API</h1>
        <p>
          面向开发者的行情接入说明。本站通过本地代理聚合 OKX / CoinGecko，便于你二次开发自有平台。
        </p>
      </section>

      <div className="product-hero-band">
        <div>
          <strong>先跑通本地，再按需升级官方 Key</strong>
          <p>开发阶段用 Vite 代理即可；上线请把密钥放在服务端，不要写进前端。</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => void testPing()}>
          测试 /ping
        </button>
      </div>
      <p className="muted" style={{ marginTop: '-0.4rem' }}>{ping}</p>

      <h2 className="section-title">方案对比</h2>
      <div className="product-grid">
        {PLANS.map((p) => (
          <article key={p.name} className="product-card">
            <div className="product-card__top">
              <span className="tag">套餐</span>
              <h3>{p.name}</h3>
              <p className="price">{p.price}</p>
              <p>{p.qps}</p>
            </div>
            <p className="muted">{p.note}</p>
          </article>
        ))}
      </div>

      <h2 className="section-title">可用端点</h2>
      <div className="table-wrap">
        <table className="markets">
          <thead>
            <tr>
              <th>方法</th>
              <th style={{ textAlign: 'left' }}>路径</th>
              <th style={{ textAlign: 'left' }}>说明</th>
            </tr>
          </thead>
          <tbody>
            {ENDPOINTS.map((e) => (
              <tr key={e.path}>
                <td className="mono">{e.method}</td>
                <td className="mono" style={{ textAlign: 'left' }}>{e.path}</td>
                <td style={{ textAlign: 'left', whiteSpace: 'normal' }}>{e.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="section-title">代码示例</h2>
      <div className="code-panel">
        <div className="code-panel__bar">
          <span>JavaScript</span>
          <button type="button" className="ghost-btn" onClick={() => void copy()}>
            {copied ? '已复制' : '复制'}
          </button>
        </div>
        <pre>{SAMPLE}</pre>
      </div>

      <h2 className="section-title">接入步骤</h2>
      <ol className="steps">
        <li>本地运行 <code>npm run dev</code>，通过 <code>/api/cg</code>、<code>/api/okx</code> 代理请求。</li>
        <li>在项目根目录配置 <code>VITE_COINGECKO_API_KEY</code>（可选，降低 429）。</li>
        <li>生产环境改为后端转发，隐藏密钥，并遵守数据源服务条款。</li>
        <li>需要更高配额时前往 CoinGecko 官方 API 页面升级套餐。</li>
      </ol>
    </>
  )
}
