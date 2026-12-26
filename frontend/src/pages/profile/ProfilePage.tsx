import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Profile" description="Your account information." />
      <EmptyState title="Not built yet" message="Your account details will appear here." />
    </>
  )
}
