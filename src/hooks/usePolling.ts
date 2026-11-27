import { useCallback, useEffect, useRef, useState } from 'react'

type Options = {
  intervalMs?: number
  immediate?: boolean
}

export function usePolling<T>(
  fetcher: () => Promise<T>,
  { intervalMs = 45000, immediate = true }: Options = {},
) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    else setRefreshing(true)
    setError(null)
    try {
      const next = await fetcherRef.current()
      setData(next)
      setUpdatedAt(new Date())
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    if (immediate) void load(false)
    const id = window.setInterval(() => void load(true), intervalMs)
    return () => window.clearInterval(id)
  }, [immediate, intervalMs, load])

  return { data, error, loading, refreshing, updatedAt, reload: () => load(false) }
}
