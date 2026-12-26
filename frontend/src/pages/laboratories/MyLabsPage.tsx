import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'

export default function MyLabsPage() {
  return (
    <>
      <PageHeader title="My labs" description="Manage the laboratories you created." />
      <EmptyState title="Not built yet" message="Your laboratories will appear here." />
    </>
  )
}
