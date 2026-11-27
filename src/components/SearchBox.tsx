import { useEffect, useState } from 'react'
import { searchCoins, type SearchResult } from '../api/coingecko'

type Props = {
  onSelect: (id: string) => void
}

export function SearchBox({ onSelect }: Props) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [results, setResults] = useState<SearchResult['coins']>([])
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!q.trim()) {
      setResults([])
      return
    }
    const t = window.setTimeout(async () => {
      setBusy(true)
      try {
        const data = await searchCoins(q.trim())
        setResults(data.coins.slice(0, 8))
        setOpen(true)
      } catch {
        setResults([])
      } finally {
        setBusy(false)
      }
    }, 320)
    return () => window.clearTimeout(t)
  }, [q])

  return (
    <div className="search-wrap">
      <div className="search-box">
        <span aria-hidden>⌕</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          placeholder="搜索币种…"
          aria-label="搜索加密货币"
        />
        {busy && <span style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>…</span>}
      </div>
      {open && results.length > 0 && (
        <div className="search-dropdown">
          {results.map((c) => (
            <button
              key={c.id}
              type="button"
              className="list-row"
              style={{ width: '100%', border: 0, background: 'transparent', cursor: 'pointer', textAlign: 'left' }}
              onMouseDown={() => {
                onSelect(c.id)
                setQ('')
                setOpen(false)
              }}
            >
              <img className="coin-icon" src={c.thumb} alt="" />
              <div className="coin-meta">
                <strong>{c.name}</strong>
                <span>{c.symbol}</span>
              </div>
              <span className="mono" style={{ color: 'var(--muted)' }}>
                #{c.market_cap_rank ?? '—'}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
