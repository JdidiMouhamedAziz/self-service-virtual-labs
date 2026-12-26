import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'

export default function HistoryPage() {
  return (
    <>
      <PageHeader title="History" description="Past operations on your laboratories." />
      <EmptyState title="Not built yet" message="Your operation history will appear here." />
    </>
  )
}
