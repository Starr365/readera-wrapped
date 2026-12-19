export const ProgressBar = ({ ratio }: { ratio: number }) => (
  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={Math.round(ratio * 100)} aria-valuemin={0} aria-valuemax={100}>
    <div className="h-full origin-left animate-growx rounded-full bg-accent" style={{ width: `${Math.round(ratio * 100)}%` }} />
  </div>
)
