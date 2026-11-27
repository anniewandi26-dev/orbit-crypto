type Props = {
  prices?: number[]
  up?: boolean
}

function downsample(prices: number[], maxPoints = 24) {
  if (prices.length <= maxPoints) return prices
  const step = (prices.length - 1) / (maxPoints - 1)
  const out: number[] = []
  for (let i = 0; i < maxPoints; i += 1) {
    out.push(prices[Math.round(i * step)]!)
  }
  return out
}

export function Sparkline({ prices, up }: Props) {
  if (!prices || prices.length < 2) {
    return <span className="spark" />
  }

  const series = downsample(prices)
  const w = 88
  const h = 28
  const min = Math.min(...series)
  const max = Math.max(...series)
  const range = max - min || 1
  const points = series
    .map((p, i) => {
      const x = (i / (series.length - 1)) * w
      const y = h - ((p - min) / range) * (h - 4) - 2
      return `${x},${y}`
    })
    .join(' ')

  const color = up === false ? '#ff7a7a' : '#4dffb5'

  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden>
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" points={points} />
    </svg>
  )
}
