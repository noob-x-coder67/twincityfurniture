import { useSyncExternalStore, type AnchorHTMLAttributes } from 'react'

const eventName = 'tcf:navigate'
const locations = new Map<string, { x: number; y: number; focus?: string }>()
let serial = 0
let navigation: 'push' | 'replace' | 'restore' = 'push'
function subscribe(listener: () => void) {
  const pop = () => {
    navigation = 'restore'
    listener()
  }
  window.addEventListener('popstate', pop)
  window.addEventListener(eventName, listener)
  return () => {
    window.removeEventListener('popstate', pop)
    window.removeEventListener(eventName, listener)
  }
}
const getURL = () => location.pathname + location.search
export const useURL = () => useSyncExternalStore(subscribe, getURL)
export function go(to: string, replace = false) {
  if (!to.startsWith('/') || to.startsWith('//')) return
  if (to === getURL()) return
  const prior = history.state?.tcf ?? String(serial++)
  if (!history.state?.tcf) history.replaceState({ tcf: prior }, '')
  locations.set(prior, { x: scrollX, y: scrollY, focus: (document.activeElement as HTMLElement | null)?.id })
  navigation = replace ? 'replace' : 'push'
  if (replace) history.replaceState({ tcf: prior }, '', to)
  else history.pushState({ tcf: String(serial++) }, '', to)
  window.dispatchEvent(new Event(eventName))
}
export function restoreNavigation() {
  if (navigation === 'replace') return
  const stored = navigation === 'restore' ? locations.get(history.state?.tcf) : undefined
  const position = () => {
    if (stored) {
      scrollTo({ left: stored.x, top: stored.y, behavior: 'instant' })
      if (stored.focus) document.getElementById(stored.focus)?.focus({ preventScroll: true })
    } else {
      scrollTo({ top: 0, behavior: 'instant' })
      document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
    }
  }
  if (document.querySelector('main h1, .shop-studio')) {
    position()
    return
  }
  const observer = new MutationObserver(() => {
    if (!document.querySelector('main h1, .shop-studio')) return
    observer.disconnect()
    clearTimeout(timeout)
    position()
  })
  observer.observe(document.getElementById('root')!, { childList: true, subtree: true })
  const timeout = window.setTimeout(() => observer.disconnect(), 2500)
  return () => {
    observer.disconnect()
    clearTimeout(timeout)
  }
}
export function Link({ href = '/', onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event)
        if (
          event.defaultPrevented ||
          props.target ||
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey ||
          !href.startsWith('/') ||
          href.startsWith('//')
        )
          return
        event.preventDefault()
        go(href)
      }}
    />
  )
}
