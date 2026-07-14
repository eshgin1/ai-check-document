import type { CheckStatus } from '../types'
import { STATUS_LABELS } from '../utils'

interface StatusBadgeProps {
  status: CheckStatus
  label?: string
  size?: 'sm' | 'md'
}

export function StatusBadge({ status, label, size = 'sm' }: StatusBadgeProps) {
  return (
    <span
      className={`status-badge status-badge--${status} status-badge--${size}`}
      role="status"
    >
      <span className="status-badge__dot" aria-hidden="true" />
      {label ?? STATUS_LABELS[status]}
    </span>
  )
}
