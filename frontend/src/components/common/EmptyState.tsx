import { Inbox } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  message: string
  action?: ReactNode
}

export default function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <div className="app-panel text-center p-5">
      <Inbox size={32} className="text-secondary mb-3" aria-hidden="true" />
      <h2 className="h5">{title}</h2>
      <p className="text-secondary mb-0">{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
