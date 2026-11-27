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
  return (
    <article className="reader">
      <button type="button" className="ghost-btn" onClick={onBack}>
        ← 返回列表
      </button>
      <header className="reader__head">
        <h2>{article.title}</h2>
        <p>{article.summary}</p>
      </header>
      {article.sections.map((s) => (
        <section key={s.heading} className="reader__section">
          <h3>{s.heading}</h3>
          {s.paragraphs.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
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
      <p className="muted">内容由币势学堂整理，仅供学习，不构成投资建议。</p>
    </article>
  )
}

function CoinReader({ coin, onBack }: { coin: CoinMarket; onBack: () => void }) {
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
              {coin.name} <span style={{ color: 'var(--muted)' }}>{coin.symbol.toUpperCase()}</span>
            </h2>
          </div>
        </div>
        <p>来自实时行情的币种解读页，可对照价格与涨跌理解市场热度。</p>
      </header>
      <div className="stats-row">
        <div className="stat">
          <div className="stat__label">最新价</div>
          <div className="stat__value">{formatUsd(coin.current_price)}</div>
        </div>
        <div className="stat">
          <div className="stat__label">24h 涨跌</div>
          <div className={`stat__value ${pctClass(coin.price_change_percentage_24h_in_currency)}`}>
            {formatPct(coin.price_change_percentage_24h_in_currency)}
          </div>
        </div>
        <div className="stat">
          <div className="stat__label">24h 成交额</div>
          <div className="stat__value">{formatUsd(coin.total_volume, 0)}</div>
        </div>
        <div className="stat">
          <div className="stat__label">24h 高低</div>
          <div className="stat__value" style={{ fontSize: '1rem' }}>
            {formatUsd(coin.low_24h)} – {formatUsd(coin.high_24h)}
          </div>
        </div>
      </div>
      <section className="reader__section">
        <h3>怎么读这个币</h3>
        <p>
          若 24h 涨幅靠前且成交额靠前，说明短线关注度较高；若大涨但成交偏弱，波动可能更不稳定。
        </p>
        <p>
          市值字段在 OKX 兜底模式下可能为空，完整市值需等 CoinGecko 数据恢复。更完整列表请回到「加密货币」页。
        </p>
      </section>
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
        const data = await fetchMarketsReliable(1, 100)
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

  const cells = useMemo(() => rows ?? [], [rows])

  if (loading) return <div className="state">正在加载实时热图…</div>
  if (error && !rows) {
    return (
      <div className="state state--error">
        {error}
        <div style={{ marginTop: '0.75rem' }} className="muted">
          热图依赖实时行情接口，请稍后重试。
        </div>
      </div>
    )
  }

  return (
    <div className="heatmap">
      <p className="muted">点击色块可进入该币种阅读页（颜色越深表示 24h 涨跌幅度越大）。</p>
      <div className="heatmap__grid">
        {cells.map((c) => {
          const change = c.price_change_percentage_24h_in_currency ?? 0
          const intensity = 0.18 + Math.min(Math.abs(change) / 12, 0.55)
          return (
            <button
              key={c.id}
              type="button"
              className="heatmap__cell heatmap__cell--btn"
              onClick={() => onOpen(c)}
              style={{
                background:
                  change >= 0
                    ? `rgba(52, 211, 153, ${intensity})`
                    : `rgba(248, 113, 113, ${intensity})`,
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
          <h3>{g.title}</h3>
          <p>{g.summary}</p>
          <span className="article-card__cta">点击阅读全文 →</span>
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
        <h1>了解更多</h1>
        <p>币势学堂：每篇文章、术语、问题与热图币种都可点进去阅读完整内容。</p>
      </section>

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
            className={`chip ${tab === id && reader.kind === 'list' ? 'is-active' : ''} ${tab === id && reader.kind !== 'list' ? 'is-active' : ''}`}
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
            点击任一板块卡片，可下钻查看该分类下的币种列表（数据来自 CoinGecko 分类接口）。
          </p>
          <CategoriesView mode="categories" compact />
        </>
      )}
    </>
  )
}
