import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'

export default function LabDetailPage() {
  return (
    <>
      <PageHeader title="Lab details" description="Status, resources and access information." />
      <EmptyState title="Not built yet" message="Lab information and actions will appear here." />
    </>
  )
}
