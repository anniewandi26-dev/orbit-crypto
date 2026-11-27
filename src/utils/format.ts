export function formatUsd(n: number | null | undefined, digits = 2): string {
  if (n == null || Number.isNaN(n)) return '—'
  if (Math.abs(n) >= 1e12) return `$${ (n / 1e12).toFixed(3) }T`
  if (Math.abs(n) >= 1e9) return `$${ (n / 1e9).toFixed(3) }B`
  if (Math.abs(n) >= 1e6) return `$${ (n / 1e6).toFixed(3) }M`
  if (Math.abs(n) >= 1) return `$${ n.toLocaleString('en-US', { maximumFractionDigits: digits }) }`
  if (Math.abs(n) >= 0.01) return `$${ n.toFixed(4) }`
  return `$${ n.toPrecision(4) }`
}

export function formatPct(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—'
  const sign = n > 0 ? '+' : ''
  return `${sign}${n.toFixed(2)}%`
}

export function formatInt(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—'
  return n.toLocaleString('en-US')
}

export function pctClass(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n) || n === 0) return 'pct-flat'
  return n > 0 ? 'pct-up' : 'pct-down'
}
