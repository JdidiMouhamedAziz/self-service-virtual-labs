import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Overview of your laboratories." />
      <EmptyState title="Not built yet" message="Your lab summary and quota will appear here." />
    </>
  )
}
