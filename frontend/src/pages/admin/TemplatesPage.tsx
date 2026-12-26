import { useState } from 'react'
import { Alert, Badge, Button, Table } from 'react-bootstrap'
import TemplateFormModal from '../../components/admin/TemplateFormModal'
import ErrorState from '../../components/common/ErrorState'
import LoadingState from '../../components/common/LoadingState'
import PageHeader from '../../components/common/PageHeader'
import { useCategories, useSaveTemplate, useTemplates } from '../../hooks/useCatalog'
import type { LabTemplate } from '../../types/lab'

export default function TemplatesPage() {
  const categories = useCategories()
  const templates = useTemplates()
  const toggle = useSaveTemplate()
  // undefined: form closed. null: new template.
  const [editing, setEditing] = useState<LabTemplate | null | undefined>(undefined)

  const header = <PageHeader title="Templates" description="Manage what users can create from the catalog." />

  if (categories.isPending || templates.isPending) {
    return (
      <>
        {header}
        <LoadingState label="Loading templates…" />
      </>
    )
  }

  if (categories.isError || templates.isError) {
    return (
      <>
        {header}
        <ErrorState
          message="The templates could not be loaded."
          onRetry={() => {
            void categories.refetch()
            void templates.refetch()
          }}
        />
      </>
    )
  }

  const categoryName = (id: string) => categories.data.find((item) => item.id === id)?.name ?? id

  return (
    <>
      {header}
      <Button className="mb-3" onClick={() => setEditing(null)}>
        New template
      </Button>

      {toggle.isError && <Alert variant="danger">{toggle.error.message}</Alert>}

      <div className="app-panel">
        <Table responsive hover className="mb-0 align-middle">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Resources</th>
              <th>Status</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {templates.data.map((template) => (
              <tr key={template.id}>
                <td>{template.name}</td>
                <td>{categoryName(template.categoryId)}</td>
                <td className="small text-nowrap">
                  {template.resources.cpu} CPU · {template.resources.ramGb} GB · {template.resources.storageGb} GB
                </td>
                <td>
                  <Badge bg={template.isActive ? 'success' : 'secondary'}>
                    {template.isActive ? 'Enabled' : 'Disabled'}
                  </Badge>
                </td>
                <td className="text-end text-nowrap">
                  <Button size="sm" variant="outline-secondary" className="me-2" onClick={() => setEditing(template)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline-secondary"
                    disabled={toggle.isPending}
                    onClick={() => toggle.mutate({ ...template, isActive: !template.isActive })}
                  >
                    {template.isActive ? 'Disable' : 'Enable'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      {editing !== undefined && (
        <TemplateFormModal
          template={editing ?? undefined}
          categories={categories.data}
          onClose={() => setEditing(undefined)}
        />
      )}
    </>
  )
}
