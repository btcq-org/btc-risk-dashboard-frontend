import { useEffect, useRef, useState } from 'react'

/**
 * Scroll reveal, as on qbtc.net: the element gets `is-visible` once 15% of it
 * is in view (or once it has been scrolled past), and never un-reveals. Pair with the `.reveal` class.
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
        // Reveal when it comes into view, or when it was scrolled past without
        // ever being caught in view (a fast flick or a jump), so nothing stays hidden.
        if (entries.some((entry) => entry.isIntersecting || entry.boundingClientRect.top < 0)) {
          setVisible(true)
          io.disconnect()
        }
      },
      { threshold: [0, 0.15], rootMargin: '0px 0px -8% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [visible])

  return { ref, className: `reveal${visible ? ' is-visible' : ''}` }
}
