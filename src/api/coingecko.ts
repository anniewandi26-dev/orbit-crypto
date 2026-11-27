const IS_DEV = import.meta.env.DEV
const BASE = IS_DEV ? '/api/cg' : 'https://api.coingecko.com/api/v3'
const OKX_BASE = IS_DEV ? '/api/okx' : 'https://www.okx.com'
const BINANCE_BASE = IS_DEV ? '/api/binance' : 'https://data-api.binance.vision'
const CG_TIMEOUT_MS = 8000
const FAST_TIMEOUT_MS = 15000

type CacheEntry = { at: number; data: unknown }
const cache = new Map<string, CacheEntry>()
const inflight = new Map<string, Promise<unknown>>()

const DEFAULT_TTL = 25_000

function cacheKey(path: string, params?: Record<string, string | number | boolean>) {
  const q = params
    ? Object.entries(params)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}=${v}`)
        .join('&')
    : ''
  return `${path}?${q}`
}

async function fetchWithTimeout(url: string, headers: Record<string, string> = {}, timeoutMs = FAST_TIMEOUT_MS) {
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    return await fetch(url, { headers, signal: ctrl.signal })
  } finally {
    window.clearTimeout(timer)
  }
}

async function get<T>(
  path: string,
  params?: Record<string, string | number | boolean>,
  ttl = DEFAULT_TTL,
): Promise<T> {
  const key = cacheKey(path, params)
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < ttl) {
    return hit.data as T
  }

  const existing = inflight.get(key)
  if (existing) return existing as Promise<T>

  const url = new URL(path, window.location.origin)
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)))
  }

  const headers: Record<string, string> = { Accept: 'application/json' }
  const apiKey = import.meta.env.VITE_COINGECKO_API_KEY as string | undefined
  if (apiKey) headers['x-cg-demo-api-key'] = apiKey

  const request = (async () => {
    let res: Response
    try {
      res = await fetchWithTimeout(`${BASE}${path}${url.search}`, headers, CG_TIMEOUT_MS)
    } catch {
      throw new Error('网络超时，请检查网络后重试')
    }

    if (res.status === 429) {
      throw new Error('CoinGecko 请求过于频繁（429）。请稍等，或配置免费 Demo API Key。')
    }
    if (!res.ok) {
      throw new Error(`CoinGecko ${res.status}: ${path}`)
    }
    const data = (await res.json()) as T
    cache.set(key, { at: Date.now(), data })
    return data
  })()

  inflight.set(key, request)
  try {
    return (await request) as T
  } finally {
    inflight.delete(key)
  }
}

export type GlobalData = {
  data: {
    active_cryptocurrencies: number
    markets: number
    total_market_cap: Record<string, number>
    total_volume: Record<string, number>
    market_cap_percentage: Record<string, number>
    market_cap_change_percentage_24h_usd: number
    updated_at: number
  }
}

export type CoinMarket = {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  market_cap: number
  market_cap_rank: number
  fully_diluted_valuation: number | null
  total_volume: number
  high_24h: number
  low_24h: number
  price_change_percentage_1h_in_currency?: number
  price_change_percentage_24h_in_currency?: number
  price_change_percentage_7d_in_currency?: number
  circulating_supply: number
  sparkline_in_7d?: { price: number[] }
  last_updated: string
  _source?: 'coingecko' | 'okx' | 'binance'
}

export type Exchange = {
  id: string
  name: string
  year_established: number | null
  country: string | null
  trust_score: number
  trust_score_rank: number
  trade_volume_24h_btc: number
  image: string
  url: string
}

export type TrendingResponse = {
  coins: Array<{
    item: {
      id: string
      name: string
      symbol: string
      market_cap_rank: number
      thumb: string
      small: string
      data?: {
        price: number
        price_change_percentage_24h: Record<string, number>
      }
    }
  }>
}

export type Category = {
  id: string
  name: string
  market_cap: number
  market_cap_change_24h: number
  volume_24h: number
  top_3_coins: string[]
}

export type SearchResult = {
  coins: Array<{
    id: string
    name: string
    symbol: string
    market_cap_rank: number | null
    thumb: string
  }>
}

export function fetchGlobal() {
  return get<GlobalData>('/global', undefined, 30_000)
}

export function fetchMarkets(page = 1, perPage = 100, category?: string) {
  return get<CoinMarket[]>(
    '/coins/markets',
    {
      vs_currency: 'usd',
      order: 'market_cap_desc',
      per_page: perPage,
      page,
      sparkline: true,
      price_change_percentage: '1h,24h,7d',
      ...(category ? { category } : {}),
    },
    25_000,
  )
}

export function fetchExchanges(page = 1, perPage = 50) {
  return get<Exchange[]>('/exchanges', { per_page: perPage, page }, 60_000)
}

export function fetchTrending() {
  return get<TrendingResponse>('/search/trending', undefined, 45_000)
}

export function fetchCategories() {
  return get<Category[]>('/coins/categories', undefined, 120_000)
}

export function searchCoins(query: string) {
  return get<SearchResult>('/search', { query }, 10_000)
}

function toMarketRow(
  symbol: string,
  price: number,
  change24h: number,
  volume: number,
  high: number,
  low: number,
  rank: number,
  source: CoinMarket['_source'],
): CoinMarket {
  const id = symbol.toLowerCase()
  return {
    id,
    symbol: id,
    name: symbol.toUpperCase(),
    image: `https://assets.coincap.io/assets/icons/${id}@2x.png`,
    current_price: price,
    market_cap: 0,
    market_cap_rank: rank,
    fully_diluted_valuation: null,
    total_volume: volume,
    high_24h: high,
    low_24h: low,
    price_change_percentage_24h_in_currency: change24h,
    circulating_supply: 0,
    last_updated: new Date().toISOString(),
    _source: source,
  }
}

let okxCache: { at: number; rows: CoinMarket[] } | null = null
let okxInflight: Promise<CoinMarket[]> | null = null

export async function fetchMarketsFromOkx(): Promise<CoinMarket[]> {
  if (okxCache && Date.now() - okxCache.at < 45_000) return okxCache.rows
  if (okxInflight) return okxInflight

  okxInflight = (async () => {
    const res = await fetchWithTimeout(`${OKX_BASE}/api/v5/market/tickers?instType=SPOT`)
    if (!res.ok) throw new Error(`OKX ${res.status}`)
    const json = (await res.json()) as {
      code: string
      data: Array<{
        instId: string
        last: string
        open24h: string
        high24h: string
        low24h: string
        volCcy24h: string
      }>
    }
    if (json.code !== '0') throw new Error('OKX 返回异常')

    const rows = json.data
      .filter((r) => r.instId.endsWith('-USDT'))
      .map((r) => {
        const last = Number(r.last)
        const open = Number(r.open24h) || last
        const change = open ? ((last - open) / open) * 100 : 0
        const symbol = r.instId.replace(/-USDT$/, '')
        return {
          symbol,
          last,
          change,
          volume: Number(r.volCcy24h) || 0,
          high: Number(r.high24h) || last,
          low: Number(r.low24h) || last,
        }
      })
      .sort((a, b) => b.volume - a.volume)
      .slice(0, 60)
      .map((r, i) => toMarketRow(r.symbol, r.last, r.change, r.volume, r.high, r.low, i + 1, 'okx'))

    okxCache = { at: Date.now(), rows }
    return rows
  })()

  try {
    return await okxInflight
  } finally {
    okxInflight = null
  }
}

export async function fetchMarketsFromBinance(): Promise<CoinMarket[]> {
  const res = await fetchWithTimeout(`${BINANCE_BASE}/api/v3/ticker/24hr`)
  if (!res.ok) throw new Error(`Binance ${res.status}`)
  const rows = (await res.json()) as Array<{
    symbol: string
    lastPrice: string
    priceChangePercent: string
    quoteVolume: string
    highPrice: string
    lowPrice: string
  }>

  return rows
    .filter((r) => r.symbol.endsWith('USDT') && !r.symbol.includes('_'))
    .sort((a, b) => Number(b.quoteVolume) - Number(a.quoteVolume))
    .slice(0, 80)
    .map((r, i) => {
      const symbol = r.symbol.replace(/USDT$/, '')
      return toMarketRow(
        symbol,
        Number(r.lastPrice),
        Number(r.priceChangePercent),
        Number(r.quoteVolume),
        Number(r.highPrice),
        Number(r.lowPrice),
        i + 1,
        'binance',
      )
    })
}

/**
 * 本地开发优先 OKX（经代理更稳）；线上 GitHub Pages 优先 CoinGecko（浏览器 CORS 可用）。
 */
export async function fetchMarketsReliable(page = 1, perPage = 100, category?: string) {
  if (category) {
    const rows = await fetchMarkets(page, perPage, category)
    return rows.map((r) => ({ ...r, _source: 'coingecko' as const }))
  }

  const primary = IS_DEV ? fetchMarketsFromOkx : () => fetchMarkets(page, perPage).then((rows) => rows.map((r) => ({ ...r, _source: 'coingecko' as const })))
  const secondary = IS_DEV
    ? () => fetchMarkets(page, perPage).then((rows) => rows.map((r) => ({ ...r, _source: 'coingecko' as const })))
    : fetchMarketsFromOkx

  try {
    return await primary()
  } catch (primaryErr) {
    try {
      return await secondary()
    } catch {
      try {
        return await fetchMarketsFromBinance()
      } catch {
        throw primaryErr instanceof Error ? primaryErr : new Error('行情加载失败')
      }
    }
  }
}

/** 可选：用 CoinGecko 覆盖更完整的市值字段 */
export async function tryEnrichFromCoinGecko(): Promise<CoinMarket[] | null> {
  try {
    const rows = await fetchMarkets(1, 100)
    return rows.map((r) => ({ ...r, _source: 'coingecko' as const }))
  } catch {
    return null
  }
}
