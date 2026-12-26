import { useState } from 'react'
import { Alert, Button, Spinner } from 'react-bootstrap'
import { useDeleteLab, useLabAction } from '../../hooks/useLabs'
import type { Lab } from '../../types/lab'
import DeleteLabModal from './DeleteLabModal'

interface LabActionsProps {
  lab: Lab
  onDeleted: (labName: string) => void
}

export default function LabActions({ lab, onDeleted }: LabActionsProps) {
  const action = useLabAction(lab.id)
  const remove = useDeleteLab(lab.id)
  const [confirming, setConfirming] = useState(false)
  const busy = action.isPending || remove.isPending

  async function handleDelete(keepData: boolean) {
    try {
      // mutateAsync still resolves if this row disappears after the list refreshes.
      await remove.mutateAsync(keepData)
      setConfirming(false)
      onDeleted(lab.name)
    } catch {
      setConfirming(false) // The error is shown below.
    }
  }

  const error = action.error ?? remove.error

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center gap-2">
        {lab.status === 'stopped' ? (
          <Button size="sm" disabled={busy} onClick={() => action.mutate('start')}>
            Start
          </Button>
        ) : (
          <>
            <Button size="sm" variant="outline-secondary" disabled={busy} onClick={() => action.mutate('stop')}>
              Stop
            </Button>
            <Button size="sm" variant="outline-secondary" disabled={busy} onClick={() => action.mutate('restart')}>
              Restart
            </Button>
          </>
        )}
        <Button size="sm" variant="outline-danger" disabled={busy} onClick={() => setConfirming(true)}>
          Delete
        </Button>
        {action.isPending && <Spinner animation="border" size="sm" role="status" aria-label="Working" />}
      </div>

      {error && (
        <Alert variant="danger" className="small mt-2 mb-0 py-2">
          {error.message}
        </Alert>
      )}

      {confirming && (
        <DeleteLabModal
          labName={lab.name}
          isDeleting={remove.isPending}
          onCancel={() => setConfirming(false)}
          onConfirm={(keepData) => void handleDelete(keepData)}
        />
      )}
    </div>
  )
}
