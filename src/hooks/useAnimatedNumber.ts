import { useState, useEffect, useRef } from 'react'

interface AnimatedNumberOptions {
  /** Count up from 0 on first render (qbtc.net's count-up), not just on change. */
  fromZero?: boolean
  /** Called once the number lands on its target. */
  onComplete?: () => void
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * qbtc.net's counter curve: 90% linear then a 10% cubic ease-out settle, so
 * the rate reads honestly and the landing is soft.
 */
export const counterEase = (t: number) =>
  t < 0.9 ? t : 0.9 + (1 - Math.pow(1 - (t - 0.9) / 0.1, 3)) * 0.1

/**
 * Animates a number from its current value to a target value.
 * @param targetValue The target number to animate to
 * @param duration Duration of the animation in milliseconds (default: 1000ms)
 * @returns The current animated value
 */
export const useAnimatedNumber = (
  targetValue: number,
  duration: number = 1000,
  { fromZero = false, onComplete }: AnimatedNumberOptions = {}
): number => {
  const startAtZero = fromZero && !prefersReducedMotion()
  const [currentValue, setCurrentValue] = useState(startAtZero ? 0 : targetValue)
  const animationFrameRef = useRef<number | null>(null)
  const currentValueRef = useRef(startAtZero ? 0 : targetValue)
  const prevTargetRef = useRef(startAtZero ? 0 : targetValue)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    if (prevTargetRef.current === targetValue) {
      return
    }

    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current)
    }
    prevTargetRef.current = targetValue

    if (prefersReducedMotion()) {
      setCurrentValue(targetValue)
      currentValueRef.current = targetValue
      onCompleteRef.current?.()
      return
    }

    const startValue = currentValueRef.current
    const difference = targetValue - startValue
    const startTime = performance.now()

    const animate = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1)
      const newValue = Math.round(startValue + difference * counterEase(progress))
      setCurrentValue(newValue)
      currentValueRef.current = newValue

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate)
      } else {
        setCurrentValue(targetValue)
        currentValueRef.current = targetValue
        animationFrameRef.current = null
        onCompleteRef.current?.()
      }
    }

    animationFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
        // Let the next run (or StrictMode's re-run) pick up from here.
        prevTargetRef.current = currentValueRef.current
      }
    }
  }, [targetValue, duration])

  return currentValue
}
