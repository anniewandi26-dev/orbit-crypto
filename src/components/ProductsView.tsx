export type AppTab =
  | 'markets'
  | 'exchanges'
  | 'rwa'
  | 'learn'
  | 'products'
  | 'api'
  | 'cards'

type Product = {
  id: string
  title: string
  tag: string
  desc: string
  points: string[]
  cta: string
  to: AppTab
}

const PRODUCTS: Product[] = [
  {
    id: 'dashboard',
    title: '实时行情看板',
    tag: '核心',
    desc: '全球市值、成交量、BTC/ETH 占比与币种排行，自动刷新。',
    points: ['Top 80+ 实时报价', '热门 / 涨跌榜', '7 日迷你走势'],
    cta: '打开行情',
    to: 'markets',
  },
  {
    id: 'exchanges',
    title: '交易所信任榜',
    tag: '市场',
    desc: '按信任分与成交量查看全球交易所，辅助评估流动性与风险。',
    points: ['信任分排名', '24h BTC 成交量', '国家 / 成立年份'],
    cta: '查看交易所',
    to: 'exchanges',
  },
  {
    id: 'rwa',
    title: 'RWA 资产雷达',
    tag: '赛道',
    desc: '追踪代币化国债、信用、房地产等真实世界资产相关代币。',
    points: ['RWA 专属列表', '分类下钻', '自动轮询'],
    cta: '进入 RWA',
    to: 'rwa',
  },
  {
    id: 'learn',
    title: '币势学堂',
    tag: '教育',
    desc: '市值解读、术语表、风险须知与板块百科，帮你读懂行情数字。',
    points: ['入门指南', '术语词典', '常见问题'],
    cta: '开始学习',
    to: 'learn',
  },
  {
    id: 'api',
    title: 'Orbit Data API',
    tag: '开发者',
    desc: '面向开发者的行情数据能力说明、示例请求与接入指引。',
    points: ['REST 示例', '限流说明', '本地代理方案'],
    cta: '查看 API',
    to: 'api',
  },
  {
    id: 'cards',
    title: '加密消费卡对比',
    tag: '消费',
    desc: '对比主流加密借记/信用卡的返现、年费与托管模式，并预约币势卡。',
    points: ['返现对比', '费用一览', '预约 waitlist'],
    cta: '对比加密卡',
    to: 'cards',
  },
]

export function ProductsView({ onNavigate }: { onNavigate: (tab: AppTab) => void }) {
  return (
    <>
      <section className="hero">
        <h1>产品中心</h1>
        <p>点击任一产品即可进入对应功能，全部为币势 ORBIT 自有产品体验。</p>
      </section>

      <div className="product-hero-band">
        <div>
          <strong>一套看板，覆盖行情 · 交易所 · RWA · 教育 · API · 加密卡</strong>
          <p>数据自动刷新，界面统一，适合作为你自建平台的产品骨架。</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => onNavigate('markets')}>
          立即体验行情
        </button>
      </div>

      <div className="product-grid">
        {PRODUCTS.map((p) => (
          <article key={p.id} className="product-card">
            <div className="product-card__top">
              <span className="tag">{p.tag}</span>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </div>
            <ul>
              {p.points.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <button type="button" className="btn-primary" onClick={() => onNavigate(p.to)}>
              {p.cta} →
            </button>
          </article>
        ))}
      </div>
    </>
  )
}
