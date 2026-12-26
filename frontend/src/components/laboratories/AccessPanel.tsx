import { useState } from 'react'
import { Button } from 'react-bootstrap'
import { useLabAccess } from '../../hooks/useLabs'
import ErrorState from '../common/ErrorState'
import LoadingState from '../common/LoadingState'

export default function AccessPanel({ labId }: { labId: string }) {
  const [visible, setVisible] = useState(false)
  const access = useLabAccess(labId, visible)

  return (
    <section className="app-panel p-4">
      <div className="d-flex justify-content-between align-items-center gap-3">
        <h2 className="h5 mb-0">Access information</h2>
        <Button size="sm" variant="outline-secondary" onClick={() => setVisible((value) => !value)}>
          {visible ? 'Hide' : 'Show'}
        </Button>
      </div>

      {visible && access.isPending && <LoadingState />}
      {visible && access.isError && (
        <div className="mt-3">
          <ErrorState message="Access information could not be loaded." onRetry={() => void access.refetch()} />
        </div>
      )}
      {visible && access.data && (
        <>
          <dl className="mt-3 mb-2">
            {[...access.data.fields, { label: 'Password', value: access.data.secret }].map((field) => (
              <div key={field.label} className="mb-2">
                <dt className="small text-secondary fw-normal">{field.label}</dt>
                <dd className="mb-0 text-break font-monospace">{field.value}</dd>
              </div>
            ))}
          </dl>
          <p className="small text-secondary mb-0">Mock values: they do not connect to anything.</p>
        </>
      )}
    </section>
  )
}
