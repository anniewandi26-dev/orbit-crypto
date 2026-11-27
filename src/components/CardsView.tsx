import { useMemo, useState } from 'react'

type CardRow = {
  name: string
  type: string
  cashback: string
  annualFee: string
  custody: string
  highlight: string
  region: string
}

const CARDS: CardRow[] = [
  {
    name: 'Coinbase One Card',
    type: '信用卡',
    cashback: '最高约 4% BTC',
    annualFee: '视会员方案',
    custody: '托管',
    highlight: '适合已在 Coinbase 持仓的用户',
    region: '美国',
  },
  {
    name: 'Gemini Credit Card',
    type: '信用卡',
    cashback: '最高约 4% 加密货币',
    annualFee: '$0',
    custody: '托管',
    highlight: '按消费类别阶梯返现',
    region: '美国',
  },
  {
    name: 'Crypto.com Visa',
    type: '借记 / 信用',
    cashback: '依卡级与质押',
    annualFee: '免费～订阅制',
    custody: '托管',
    highlight: '全球覆盖较广，等级体系完整',
    region: '多地区',
  },
  {
    name: 'OKX Card',
    type: '借记卡',
    cashback: '最高约 10%（活动档）',
    annualFee: '$0',
    custody: '托管',
    highlight: '可从交易所余额直接消费',
    region: '多地区',
  },
  {
    name: 'MetaMask Card',
    type: '借记卡',
    cashback: '返现 / 权益视档位',
    annualFee: '$0',
    custody: '非托管',
    highlight: '消费时从自管钱包扣款',
    region: '多地区',
  },
  {
    name: 'Bybit Card',
    type: '借记卡',
    cashback: '积分 / 阶梯返现',
    annualFee: '$0',
    custody: '托管',
    highlight: '与交易所 VIP / 消费挂钩',
    region: '多地区',
  },
  {
    name: 'Nexo Card',
    type: '借记 / 信用',
    cashback: '加密返现',
    annualFee: '$0',
    custody: '托管',
    highlight: '可切换消费余额或抵押借贷',
    region: '多地区',
  },
  {
    name: '币势 Orbit Card',
    type: '规划中',
    cashback: '目标 1%–3%',
    annualFee: '待定',
    custody: '待定',
    highlight: '预约 waitlist，后续对接发卡合作方',
    region: '规划中',
  },
]

export function CardsView() {
  const [filter, setFilter] = useState<'all' | 'credit' | 'debit' | 'self'>('all')
  const [email, setEmail] = useState('')
  const [joined, setJoined] = useState(false)

  const rows = useMemo(() => {
    return CARDS.filter((c) => {
      if (filter === 'credit') return c.type.includes('信用')
      if (filter === 'debit') return c.type.includes('借记')
      if (filter === 'self') return c.custody.includes('非托管')
      return true
    })
  }, [filter])

  return (
    <>
      <section className="hero">
        <h1>加密卡</h1>
        <p>
          对比主流加密消费卡的类型、返现、年费与托管模式。以下为公开产品信息摘要，不构成推荐；币势卡为预约产品。
        </p>
      </section>

      <div className="card-showcase">
        <div className="orbit-card-visual" aria-hidden>
          <div className="orbit-card-visual__chip" />
          <div className="orbit-card-visual__brand">币势 ORBIT</div>
          <div className="orbit-card-visual__no">•••• 8241</div>
          <div className="orbit-card-visual__foot">
            <span>WAITLIST</span>
            <span>VISA / MC</span>
          </div>
        </div>
        <div className="card-showcase__copy">
          <h2>预约币势加密卡</h2>
          <p>
            目标能力：稳定币/主流币消费、返现结算、卡级权益。正式上线需合规主体、发卡行与 KYC 流程。
          </p>
          <form
            className="waitlist"
            onSubmit={(e) => {
              e.preventDefault()
              if (!email.trim()) return
              setJoined(true)
            }}
          >
            <input
              type="email"
              required
              placeholder="输入邮箱预约"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={joined}
            />
            <button type="submit" className="btn-primary" disabled={joined}>
              {joined ? '已加入名单' : '加入 Waitlist'}
            </button>
          </form>
          {joined && <p className="pct-up">已记录（本地演示，未上传服务器）。</p>}
        </div>
      </div>

      <div className="toolbar">
        <button type="button" className={`chip ${filter === 'all' ? 'is-active' : ''}`} onClick={() => setFilter('all')}>
          全部
        </button>
        <button type="button" className={`chip ${filter === 'credit' ? 'is-active' : ''}`} onClick={() => setFilter('credit')}>
          信用卡
        </button>
        <button type="button" className={`chip ${filter === 'debit' ? 'is-active' : ''}`} onClick={() => setFilter('debit')}>
          借记卡
        </button>
        <button type="button" className={`chip ${filter === 'self' ? 'is-active' : ''}`} onClick={() => setFilter('self')}>
          非托管
        </button>
      </div>

      <div className="table-wrap">
        <table className="markets">
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}>卡片</th>
              <th>类型</th>
              <th>返现 / 权益</th>
              <th>年费</th>
              <th>托管</th>
              <th>地区</th>
              <th style={{ textAlign: 'left' }}>亮点</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.name}>
                <td style={{ textAlign: 'left' }}>
                  <strong>{c.name}</strong>
                </td>
                <td>{c.type}</td>
                <td>{c.cashback}</td>
                <td className="mono">{c.annualFee}</td>
                <td>{c.custody}</td>
                <td>{c.region}</td>
                <td style={{ textAlign: 'left', whiteSpace: 'normal' }}>{c.highlight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="section-title">怎么选卡？</h2>
      <div className="article-grid">
        <article className="article-card">
          <h3>托管 vs 非托管</h3>
          <p>托管卡把资产放在平台账户，体验接近传统银行；非托管卡尽量让资金留在自管钱包，直到刷卡瞬间才换汇扣款。</p>
        </article>
        <article className="article-card">
          <h3>别只看最高返现</h3>
          <p>高返现常绑定质押、月消费门槛或会员费。把年费、外汇费、ATM 费和到账币种一起算进真实收益。</p>
        </article>
        <article className="article-card">
          <h3>合规与 KYC</h3>
          <p>多数卡片需要身份认证，并限制发行地区。跨境使用前请确认支持商户国家与税务义务。</p>
        </article>
      </div>
    </>
  )
}
