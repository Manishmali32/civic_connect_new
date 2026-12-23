import { useCallback, useEffect, useState } from 'react'
import { getUnreadCount } from '../services/citizenService.js'

export const NOTIFICATIONS_CHANGED = 'notifications:changed'

/** Unread notification badge: loads on mount, every 60s, and when the list changes. */
export default function useUnreadCount(enabled) {
  const [count, setCount] = useState(0)

  const refresh = useCallback(() => {
    if (!enabled) return
    getUnreadCount().then(setCount).catch(() => {})
  }, [enabled])

  useEffect(() => {
    refresh()
    if (!enabled) return undefined
    const timer = setInterval(refresh, 60000)
    window.addEventListener(NOTIFICATIONS_CHANGED, refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener(NOTIFICATIONS_CHANGED, refresh)
    }
  }, [enabled, refresh])

  return count
}
