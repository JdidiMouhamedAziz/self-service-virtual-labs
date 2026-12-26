import { Link, useNavigate, useParams } from 'react-router'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import LoadingState from '../../components/common/LoadingState'
import PageHeader from '../../components/common/PageHeader'
import AccessPanel from '../../components/laboratories/AccessPanel'
import LabActions from '../../components/laboratories/LabActions'
import ResourceList from '../../components/laboratories/ResourceList'
import StatusBadge from '../../components/laboratories/StatusBadge'
import { useTemplates } from '../../hooks/useCatalog'
import { useLab } from '../../hooks/useLabs'

export default function LabDetailPage() {
  const { labId = '' } = useParams()
  const lab = useLab(labId)
  const templates = useTemplates()
  const navigate = useNavigate()

  if (lab.isPending) return <LoadingState label="Loading lab…" />
  if (lab.isError) return <ErrorState message="This lab could not be loaded." onRetry={() => void lab.refetch()} />
  if (!lab.data) {
    return (
      <EmptyState
        title="Laboratory not found"
        message="It may have been deleted."
        action={<Link to="/labs">Back to my labs</Link>}
      />
    )
  }

  const template = templates.data?.find((item) => item.id === lab.data?.templateId)

  return (
    <>
      <Link to="/labs" className="d-inline-block mb-3">
        ← My labs
      </Link>
      <PageHeader title={lab.data.name} description={template?.name} />

      <section className="app-panel p-4 mb-3">
        <div className="mb-3">
          <StatusBadge status={lab.data.status} />
          <p className="small text-secondary my-2">Created on {new Date(lab.data.createdAt).toLocaleString('en-GB')}</p>
          <ResourceList resources={lab.data.resources} />
        </div>
        <LabActions
          lab={lab.data}
          onDeleted={(deletedName) => void navigate('/labs', { replace: true, state: { deletedName } })}
        />
      </section>

      <AccessPanel key={lab.data.id} labId={lab.data.id} />
    </>
  )
}
