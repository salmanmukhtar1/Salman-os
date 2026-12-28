import { useEffect, useState } from 'react'
import { Check, CircleX, Copy } from 'lucide-react'
import { Button } from './Button'

const icons = { idle: Copy, copied: Check, failed: CircleX }
const messages = { idle: 'Copy', copied: 'Copied', failed: 'Copy failed' }

interface CopyButtonProps {
  text: string
  /** What is copied, for screen readers: "Copy {label}". */
  label: string
}

export function CopyButton({ text, label }: CopyButtonProps) {
  const [result, setResult] = useState<keyof typeof icons>('idle')
  const Icon = icons[result]

  useEffect(() => {
    if (result === 'idle') return
    const timer = setTimeout(() => setResult('idle'), 2000)
    return () => clearTimeout(timer)
  }, [result])

  const copy = async () => {
    try {
      // Missing on insecure origins, where this throws and is reported below
      await navigator.clipboard.writeText(text)
      setResult('copied')
    } catch {
      setResult('failed')
    }
  }

  return (
    <>
      <Button onClick={() => void copy()}>
        <Icon size={16} aria-hidden="true" />
        {messages[result]}
        <span className="visually-hidden"> {label}</span>
      </Button>
      <span role="status" className="visually-hidden">
        {result !== 'idle' && messages[result]}
      </span>
    </>
  )
}
