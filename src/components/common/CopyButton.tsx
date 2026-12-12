import { useState } from 'react'

interface CopyButtonProps {
  text: string
  className?: string
  size?: 'sm' | 'md'
}

export const CopyButton = ({ text, className = '', size = 'sm' }: CopyButtonProps) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const value = text ?? ''
    if (!value) return

    const didCopy = async () => {
      if (navigator.clipboard?.writeText && window.isSecureContext) {
        await navigator.clipboard.writeText(value)
        return true
      }
      return false
    }

    const fallbackCopy = () => {
      if (!document.queryCommandSupported?.('copy')) return false
      const textarea = document.createElement('textarea')
      textarea.value = value
      textarea.style.position = 'fixed'
      textarea.style.left = '-9999px'
      textarea.style.top = '0'
      document.body.appendChild(textarea)
      textarea.focus()
      textarea.select()
      try {
        const ok = document.execCommand('copy')
        document.body.removeChild(textarea)
        return ok
      } catch {
        document.body.removeChild(textarea)
        return false
      }
    }

    try {
      let ok = await didCopy()
      if (!ok) ok = fallbackCopy()
      if (ok) {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch (err) {
      const ok = fallbackCopy()
      if (ok) {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } else {
        console.error('Failed to copy text:', err)
      }
    }
  }

  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'
  const box = size === 'sm' ? 'h-7 w-7' : 'h-9 w-9'

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        handleCopy()
      }}
      className={`inline-flex shrink-0 items-center justify-center ${box} text-fg-faint transition-colors duration-[120ms] ease-out hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-fill ${className}`}
      title={copied ? 'Copied!' : 'Copy to clipboard'}
      aria-label={copied ? 'Copied!' : 'Copy to clipboard'}
    >
      {copied ? (
        <svg key="done" className={`${iconSize} text-success rise`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path strokeLinecap="square" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg key="copy" className={iconSize} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path strokeLinecap="square" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      )}
    </button>
  )
}
