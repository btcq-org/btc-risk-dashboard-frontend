import { type ReactNode, useState, useEffect } from 'react'
import { Tooltip as HeroUITooltip, Popover, PopoverTrigger, PopoverContent } from '@heroui/react'

interface TooltipProps {
  content: ReactNode
  children: ReactNode
  position?: 'top' | 'bottom' | 'left' | 'right'
}

// Square, ruled, sans: the panel surface in miniature.
const classNames = {
  base: 'max-w-[280px] before:bg-panel before:shadow-none',
  content:
    'px-3 py-2 text-xs leading-relaxed font-sans text-fg bg-panel border border-rule rounded-lg shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6)]',
}

// HeroUI's default motion, retimed to the journey site's curve.
const motionProps = {
  variants: {
    exit: { opacity: 0, scale: 0.97, transition: { duration: 0.3, ease: [0.32, 0.72, 0, 1] } },
    enter: { opacity: 1, scale: 1, transition: { duration: 0.3, ease: [0.32, 0.72, 0, 1] } },
  },
} as const

export const Tooltip = ({ content, children, position = 'top' }: TooltipProps) => {
  const [isTouchDevice, setIsTouchDevice] = useState(false)

  useEffect(() => {
    // Detect if device supports touch
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0)
  }, [])

  // Use Popover for touch devices (works on click/tap)
  if (isTouchDevice) {
    return (
      <Popover placement={position} showArrow classNames={classNames} motionProps={motionProps}>
        <PopoverTrigger>{children}</PopoverTrigger>
        <PopoverContent>{content}</PopoverContent>
      </Popover>
    )
  }

  // Use Tooltip for non-touch devices (works on hover)
  return (
    <HeroUITooltip
      content={content}
      placement={position}
      showArrow
      delay={120}
      closeDelay={0}
      classNames={classNames}
      motionProps={motionProps}
    >
      {children}
    </HeroUITooltip>
  )
}
