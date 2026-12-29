import { Spinner } from 'react-bootstrap'

interface LoadingStateProps {
  label?: string
}

export default function LoadingState({ label = 'Loading…' }: LoadingStateProps) {
  return (
    <div className="d-flex align-items-center justify-content-center gap-2 p-5" role="status">
      <Spinner animation="border" size="sm" variant="primary" aria-hidden="true" />
      <span className="text-secondary">{label}</span>
    </div>
  )
}
