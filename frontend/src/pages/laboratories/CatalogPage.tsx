import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'

export default function CatalogPage() {
  return (
    <>
      <PageHeader title="Catalog" description="Choose an environment to create." />
      <EmptyState title="Not built yet" message="Categories and templates will appear here." />
    </>
  )
}
