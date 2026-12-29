import { useEffect } from 'react'

const VISIBLE_MS = 8_000

interface UndoToastProps {
  label: string
  onUndo: () => void
  onDismiss: () => void
}

function UndoToast({ label, onUndo, onDismiss }: UndoToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, VISIBLE_MS)
    return () => window.clearTimeout(timer)
  }, [label, onDismiss])

  return (
    <div className="toast" role="status">
      <span>{label}</span>
      <button type="button" onClick={onUndo}>Geri al</button>
    </div>
  )
}

export default UndoToast
