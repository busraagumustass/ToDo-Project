interface CompletionRingProps {
  percent: number
  completed: number
  total: number
}

function CompletionRing({ percent, completed, total }: CompletionRingProps) {
  return (
    <div
      className="completion-ring"
      role="progressbar"
      aria-label="Tamamlanan görev oranı"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${total} görevden ${completed} tanesi tamamlandı`}
      style={{ background: `conic-gradient(var(--ring) ${percent}%, var(--ring-track) 0)` }}
    >
      <strong>{percent}%</strong><span>tamamlandı</span>
    </div>
  )
}

export default CompletionRing
