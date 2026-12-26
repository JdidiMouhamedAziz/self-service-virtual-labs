import { Col, Nav, Row } from 'react-bootstrap'
import { useSearchParams } from 'react-router'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import LoadingState from '../../components/common/LoadingState'
import PageHeader from '../../components/common/PageHeader'
import TemplateCard from '../../components/laboratories/TemplateCard'
import { useCategories, useTemplates } from '../../hooks/useCatalog'

export default function CatalogPage() {
  const categories = useCategories()
  const templates = useTemplates()
  const [searchParams, setSearchParams] = useSearchParams()

  const header = <PageHeader title="Catalog" description="Choose an environment to create." />

  if (categories.isPending || templates.isPending) {
    return (
      <>
        {header}
        <LoadingState label="Loading catalog…" />
      </>
    )
  }

  if (categories.isError || templates.isError) {
    return (
      <>
        {header}
        <ErrorState
          message="The catalog could not be loaded."
          onRetry={() => {
            void categories.refetch()
            void templates.refetch()
          }}
        />
      </>
    )
  }

  const selected = categories.data.find((item) => item.id === searchParams.get('category')) ?? categories.data[0]
  const visible = templates.data.filter((item) => item.isActive && item.categoryId === selected?.id)

  return (
    <>
      {header}
      <Nav variant="pills" className="mb-4 gap-2" activeKey={selected?.id}>
        {categories.data.map((category) => (
          <Nav.Item key={category.id}>
            <Nav.Link as="button" eventKey={category.id} onClick={() => setSearchParams({ category: category.id })}>
              {category.name}
            </Nav.Link>
          </Nav.Item>
        ))}
      </Nav>

      {visible.length === 0 ? (
        <EmptyState title="No templates available" message="There is nothing to create in this category yet." />
      ) : (
        <Row xs={1} sm={2} xl={3} className="g-3">
          {visible.map((template) => (
            <Col key={template.id}>
              <TemplateCard template={template} />
            </Col>
          ))}
        </Row>
      )}
    </>
  )
}
