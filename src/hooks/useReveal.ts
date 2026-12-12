import { useEffect, useRef, useState } from 'react'

/**
 * Scroll reveal, as on qbtc.net: the element gets `is-visible` once 20% of it
 * is in view, and never un-reveals. Pair with the `.reveal` class.
 * Under prefers-reduced-motion it is visible immediately.
 */
export const useReveal = <T extends HTMLElement = HTMLDivElement>() => {
  const ref = useRef<T | null>(null)
  const [visible, setVisible] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )

  useEffect(() => {
    const el = ref.current
    if (!el || visible) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          io.disconnect()
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -10% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [visible])

  return { ref, className: `reveal${visible ? ' is-visible' : ''}` }
}
