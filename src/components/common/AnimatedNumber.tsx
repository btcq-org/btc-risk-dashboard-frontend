import { useEffect, useRef, useState } from 'react'
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber'

interface AnimatedNumberProps {
  value: number
  duration?: number
  formatter?: (value: number) => string
  className?: string
  /** Count up from 0 on first appearance (qbtc.net's count-up). */
  fromZero?: boolean
  /** Draw the orange underline once the number lands. */
  underline?: boolean
  /** Flash an orange wash when the value changes after first render. */
  flashOnChange?: boolean
}

/**
 * Displays a number that counts to its value, with qbtc.net's counter curve.
 */
export const AnimatedNumber = ({
  value,
  duration = 1000,
  formatter = (val) => val.toLocaleString(),
  className = '',
  fromZero = false,
  underline = false,
  flashOnChange = false,
}: AnimatedNumberProps) => {
  const [landed, setLanded] = useState(!fromZero)
  const animatedValue = useAnimatedNumber(value, duration, {
    fromZero,
    onComplete: underline ? () => setLanded(true) : undefined,
  })

  // Re-key the flash so the animation restarts on every change.
  const [flashKey, setFlashKey] = useState(0)
  const prevValue = useRef(value)
  useEffect(() => {
    if (flashOnChange && value !== prevValue.current) {
      setFlashKey((k) => k + 1)
    }
    prevValue.current = value
  }, [value, flashOnChange])

  const classes = [
    'tnum',
    className,
    underline ? `counted-underline${landed ? ' is-underlined' : ''}` : '',
    flashKey > 0 ? 'animate-flash' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span key={flashKey} className={classes}>
      {formatter(animatedValue)}
    </span>
  )
}
