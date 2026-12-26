import { Badge } from 'react-bootstrap'
import type { LabStatus } from '../../types/lab'

const statuses: Record<LabStatus, { label: string; variant: string }> = {
  running: { label: 'Running', variant: 'success' },
  stopped: { label: 'Stopped', variant: 'secondary' },
}

export default function StatusBadge({ status }: { status: LabStatus }) {
  const { label, variant } = statuses[status]
  return <Badge bg={variant}>{label}</Badge>
}
