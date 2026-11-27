import { useEffect, useMemo, useState } from 'react'
import { fetchMarketsReliable, type CoinMarket } from '../api/coingecko'
import {
  FAQ_ARTICLES,
  GLOSSARY_ARTICLES,
  GUIDE_ARTICLES,
  type LearnArticle,
} from '../data/learnContent'
import { formatPct, formatUsd, pctClass } from '../utils/format'
import { CategoriesView } from './CategoriesView'

type LearnTab = 'guides' | 'glossary' | 'faq' | 'heatmap' | 'categories'

type ReaderState =
  | { kind: 'list' }
  | { kind: 'article'; tab: LearnTab; article: LearnArticle }
  | { kind: 'coin'; coin: CoinMarket }

function ArticleReader({
  article,
  onBack,
}: {
  article: LearnArticle
  onBack: () => void
}) {
  const wordCount = useMemo(
    () => article.sections.reduce((n, s) => n + s.paragraphs.join('').length, 0),
    [article],
  )

  return (
    <article className="reader">
      <button type="button" className="ghost-btn" onClick={onBack}>
        ← 返回列表
      </button>
      <header className="reader__head">
        <div className="reader__meta">
          <span>约 {article.minutes} 分钟阅读</span>
          <span>{article.sections.length} 个小节</span>
          <span>{wordCount} 字</span>
        </div>
        <h2>{article.title}</h2>
        <p className="reader__summary">{article.summary}</p>
      </header>

      <div className="reader__toc">
        <strong>本篇目录</strong>
        <ol>
          {article.sections.map((s) => (
            <li key={s.heading}>
              <a href={`#sec-${s.heading}`}>{s.heading}</a>
            </li>
          ))}
        </ol>
      </div>

      {article.sections.map((s) => (
        <section key={s.heading} id={`sec-${s.heading}`} className="reader__section">
          <h3>{s.heading}</h3>
          {s.paragraphs.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </section>
      ))}

      {article.takeaways && article.takeaways.length > 0 && (
        <section className="reader__section reader__takeaways">
          <h3>要点速记</h3>
          <ul>
            {article.takeaways.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      )}

      <div className="reader__footer">
        <p>内容由币势学堂整理，仅供学习，不构成投资建议。</p>
        <button type="button" className="btn-primary" onClick={onBack}>
          读完了，返回列表
        </button>
      </div>
    </article>
  )
}

function CoinReader({ coin, onBack }: { coin: CoinMarket; onBack: () => void }) {
  const change = coin.price_change_percentage_24h_in_currency
  return (
    <article className="reader">
      <button type="button" className="ghost-btn" onClick={onBack}>
        ← 返回热图
      </button>
      <header className="reader__head">
        <div className="coin-cell" style={{ marginBottom: '0.75rem' }}>
          <img
            className="coin-icon"
            src={coin.image}
            alt=""
            onError={(e) => {
              ;(e.target as HTMLImageElement).style.visibility = 'hidden'
            }}
          />
          <div>
            <h2 style={{ margin: 0 }}>
              {coin.name} <span className="symbol-tag">{coin.symbol}</span>
            </h2>
          </div>
        </div>
        <p className="reader__summary">对照实时价格与涨跌，理解短期市场热度。以下解读仅供学习。</p>
      </header>
      <div className="stats-row">
        <div className="stat">
          <div className="stat__label">最新价</div>
          <div className="stat__value">{formatUsd(coin.current_price)}</div>
        </div>
        <div className="stat">
          <div className="stat__label">24h 涨跌</div>
          <div className={`stat__value ${pctClass(change)}`}>{formatPct(change)}</div>
        </div>
        <div className="stat">
          <div className="stat__label">24h 成交额</div>
          <div className="stat__value">{formatUsd(coin.total_volume, 0)}</div>
        </div>
        <div className="stat">
          <div className="stat__label">24h 高低</div>
          <div className="stat__value" style={{ fontSize: '0.95rem' }}>
            {formatUsd(coin.low_24h)} – {formatUsd(coin.high_24h)}
          </div>
        </div>
      </div>
      <section className="reader__section">
        <h3>怎么读这个币</h3>
        <p>
          若 24h 涨幅靠前且成交额也靠前，说明短线关注度较高，参与者更多；若大涨但成交偏弱，波动可能来自浅流动性，进出都要更小心滑点。
        </p>
        <p>
          把单币涨跌放回大盘背景：比特币、以太坊同步大涨时的跟涨，与大盘平静时的独立暴涨，含义并不相同。独立暴涨更要警惕叙事退潮后的回撤。
        </p>
        <p>
          市值字段在部分快速数据源中可能为空。完整研究还应包括代币解锁、合约权限、流动性深度与项目基本面，而不仅是这一页报价。
        </p>
      </section>
      <div className="reader__footer">
        <button type="button" className="btn-primary" onClick={onBack}>
          返回热图
        </button>
      </div>
    </article>
  )
}

function HeatmapPanel({ onOpen }: { onOpen: (c: CoinMarket) => void }) {
  const [rows, setRows] = useState<CoinMarket[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const data = await fetchMarketsReliable(1, 40)
        if (!cancelled) {
          setRows(data.slice(0, 36))
          setError(null)
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : '加载失败')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <div className="state">正在加载实时热图…</div>
  if (error && !rows) return <div className="state state--error">{error}</div>

  return (
    <div className="heatmap">
      <p className="muted">点击色块进入该币种阅读页。颜色越深，24h 涨跌幅度通常越大。</p>
      <div className="heatmap__grid">
        {(rows ?? []).map((c) => {
          const change = c.price_change_percentage_24h_in_currency ?? 0
          const intensity = 0.2 + Math.min(Math.abs(change) / 12, 0.55)
          return (
            <button
              key={c.id}
              type="button"
              className="heatmap__cell heatmap__cell--btn"
              onClick={() => onOpen(c)}
              style={{
                background:
                  change >= 0
                    ? `rgba(77, 255, 181, ${intensity})`
                    : `rgba(255, 122, 122, ${intensity})`,
              }}
            >
              <strong>{c.symbol.toUpperCase()}</strong>
              <span className={pctClass(change)}>{formatPct(change)}</span>
              <span className="heatmap__price">{formatUsd(c.current_price)}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ArticleGrid({
  articles,
  onOpen,
}: {
  articles: LearnArticle[]
  onOpen: (a: LearnArticle) => void
}) {
  return (
    <div className="article-grid">
      {articles.map((g) => (
        <button key={g.id} type="button" className="article-card article-card--btn" onClick={() => onOpen(g)}>
          <div className="article-card__badge">约 {g.minutes} 分钟</div>
          <h3>{g.title}</h3>
          <p>{g.summary}</p>
          <span className="article-card__cta">阅读全文 →</span>
        </button>
      ))}
    </div>
  )
}

export function LearnView() {
  const [tab, setTab] = useState<LearnTab>('guides')
  const [reader, setReader] = useState<ReaderState>({ kind: 'list' })

  const openArticle = (nextTab: LearnTab, article: LearnArticle) => {
    setTab(nextTab)
    setReader({ kind: 'article', tab: nextTab, article })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const switchTab = (id: LearnTab) => {
    setTab(id)
    setReader({ kind: 'list' })
  }

  return (
    <>
      <section className="hero">
        <h1>币势学堂</h1>
        <p>
          从市值、成交量到 RWA 与合约风险，每篇文章都可点进去完整阅读。建议先看入门指南，再查术语与 FAQ。
        </p>
      </section>

      <div className="learn-intro">
        <div>
          <strong>{GUIDE_ARTICLES.length}</strong>
          <span>篇指南</span>
        </div>
        <div>
          <strong>{GLOSSARY_ARTICLES.length}</strong>
          <span>个术语</span>
        </div>
        <div>
          <strong>{FAQ_ARTICLES.length}</strong>
          <span>条问答</span>
        </div>
      </div>

      <div className="toolbar">
        {(
          [
            ['guides', '入门指南'],
            ['glossary', '术语表'],
            ['faq', '常见问题'],
            ['heatmap', '行情热图'],
            ['categories', '板块分类'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`chip ${tab === id ? 'is-active' : ''}`}
            onClick={() => switchTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {reader.kind === 'article' && (
        <ArticleReader article={reader.article} onBack={() => setReader({ kind: 'list' })} />
      )}

      {reader.kind === 'coin' && (
        <CoinReader coin={reader.coin} onBack={() => setReader({ kind: 'list' })} />
      )}

      {reader.kind === 'list' && tab === 'guides' && (
        <ArticleGrid articles={GUIDE_ARTICLES} onOpen={(a) => openArticle('guides', a)} />
      )}

      {reader.kind === 'list' && tab === 'glossary' && (
        <ArticleGrid articles={GLOSSARY_ARTICLES} onOpen={(a) => openArticle('glossary', a)} />
      )}

      {reader.kind === 'list' && tab === 'faq' && (
        <ArticleGrid articles={FAQ_ARTICLES} onOpen={(a) => openArticle('faq', a)} />
      )}

      {reader.kind === 'list' && tab === 'heatmap' && (
        <HeatmapPanel
          onOpen={(coin) => {
            setReader({ kind: 'coin', coin })
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      )}

      {reader.kind === 'list' && tab === 'categories' && (
        <>
          <p className="muted" style={{ marginBottom: '0.85rem' }}>
            点击板块卡片可下钻币种列表。分类数据依赖公开接口，繁忙时可能暂时为空。
          </p>
          <CategoriesView mode="categories" compact />
        </>
      )}
    </>
  )
}
