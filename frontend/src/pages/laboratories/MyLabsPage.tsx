import { useState } from 'react'
import { Alert } from 'react-bootstrap'
import { Link, useLocation } from 'react-router'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import LoadingState from '../../components/common/LoadingState'
import PageHeader from '../../components/common/PageHeader'
import LabActions from '../../components/laboratories/LabActions'
import StatusBadge from '../../components/laboratories/StatusBadge'
import { useTemplates } from '../../hooks/useCatalog'
import { useLabs } from '../../hooks/useLabs'

export default function MyLabsPage() {
  const labs = useLabs()
  const templates = useTemplates()
  const location = useLocation()
  const [deletedName, setDeletedName] = useState((location.state as { deletedName?: string } | null)?.deletedName)

  const templateName = (id: string) => templates.data?.find((item) => item.id === id)?.name ?? id

  return (
    <>
      <PageHeader title="My labs" description="Manage the laboratories you created." />

      {deletedName && (
        <Alert variant="success" dismissible onClose={() => setDeletedName(undefined)}>
          {deletedName} was deleted.
        </Alert>
      )}

      {labs.isPending && <LoadingState label="Loading your labs…" />}
      {labs.isError && <ErrorState message="Your labs could not be loaded." onRetry={() => void labs.refetch()} />}
      {labs.data?.length === 0 && (
        <EmptyState
          title="No labs yet"
          message="Create your first lab from the catalog."
          action={
            <Link to="/catalog" className="btn btn-primary">
              Open the catalog
            </Link>
          }
        />
      )}

      <ul className="list-unstyled d-flex flex-column gap-3">
        {labs.data?.map((lab) => (
          <li key={lab.id} className="app-panel p-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div className="d-flex align-items-center gap-2">
                <h2 className="h6 mb-0 text-break">
                  <Link to={`/labs/${lab.id}`}>{lab.name}</Link>
                </h2>
                <StatusBadge status={lab.status} />
              </div>
              <div className="small text-secondary">{templateName(lab.templateId)}</div>
            </div>
            <LabActions lab={lab} onDeleted={setDeletedName} />
          </li>
        ))}
      </ul>
    </>
  )
}
