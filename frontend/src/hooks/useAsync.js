import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Runs an async loader on mount and whenever `deps` change, and exposes
 * { data, error, loading, reload } so pages can render loading/error states.
 * `deps` must be JSON-serialisable (ids, filter values, page numbers...).
 */
export default function useAsync(loader, deps = []) {
  const [tick, setTick] = useState(0)
  const [result, setResult] = useState({ key: null, data: null, error: null })
  const loaderRef = useRef(loader)

  useEffect(() => {
    loaderRef.current = loader
  })

  const key = `${JSON.stringify(deps)}:${tick}`

  useEffect(() => {
    let cancelled = false
    loaderRef.current().then(
      (data) => {
        if (!cancelled) setResult({ key, data, error: null })
      },
      (error) => {
        if (!cancelled) setResult({ key, data: null, error })
      },
    )
    return () => {
      cancelled = true
    }
  }, [key])

  const loading = result.key !== key
  const reload = useCallback(() => setTick((t) => t + 1), [])

  return {
    data: loading ? null : result.data,
    error: loading ? null : result.error,
    loading,
    reload,
  }
}
