import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Form, Spinner } from 'react-bootstrap'
import { Link, useParams } from 'react-router'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import LoadingState from '../../components/common/LoadingState'
import PageHeader from '../../components/common/PageHeader'
import ResourceList from '../../components/laboratories/ResourceList'
import { useCreateLab, useQuota, useTemplates } from '../../hooks/useCatalog'

const NAME_MAX_LENGTH = 50

export default function CreateLabPage() {
  const { templateId } = useParams()
  const templates = useTemplates()
  const quota = useQuota()
  const createLab = useCreateLab()
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState('')

  if (templates.isPending) return <LoadingState />
  if (templates.isError) {
    return <ErrorState message="The template could not be loaded." onRetry={() => void templates.refetch()} />
  }

  const template = templates.data.find((item) => item.id === templateId && item.isActive)
  if (!template) {
    return (
      <EmptyState
        title="Template not available"
        message="It does not exist or has been disabled."
        action={<Link to="/catalog">Back to the catalog</Link>}
      />
    )
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    setNameError(trimmed ? '' : 'Enter a name for your lab.')
    if (trimmed && template) createLab.mutate({ templateId: template.id, name: trimmed })
  }

  if (createLab.isSuccess) {
    return (
      <>
        <PageHeader title="Lab created" />
        <Alert variant="success">
          <strong>{createLab.data.name}</strong> was created. This is a mock: no real environment is running.
        </Alert>
        <div className="d-flex flex-wrap gap-3">
          <Link to={`/labs/${createLab.data.id}`}>View this lab</Link>
          <Link to="/catalog">Back to the catalog</Link>
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader title={`New ${template.name} lab`} description="Name your lab and check its resources." />
      <div className="app-panel p-4" style={{ maxWidth: '32rem' }}>
        <div className="mb-3">
          <ResourceList resources={template.resources} />
          {quota.data && (
            <p className="small mb-0 mt-2">
              Your usage: {quota.data.usedLabs}/{quota.data.maxLabs} labs, {quota.data.usedCpu}/{quota.data.maxCpu} CPU,{' '}
              {quota.data.usedRamGb}/{quota.data.maxRamGb} GB RAM
            </p>
          )}
        </div>

        {createLab.isError && <Alert variant="danger">{createLab.error.message}</Alert>}

        <Form noValidate onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="lab-name">
            <Form.Label>Lab name</Form.Label>
            <Form.Control
              value={name}
              maxLength={NAME_MAX_LENGTH}
              onChange={(event) => setName(event.target.value)}
              isInvalid={Boolean(nameError)}
            />
            <Form.Control.Feedback type="invalid">{nameError}</Form.Control.Feedback>
          </Form.Group>

          <div className="d-flex gap-2">
            <Button type="submit" disabled={createLab.isPending}>
              {createLab.isPending && <Spinner animation="border" size="sm" className="me-2" aria-hidden="true" />}
              {createLab.isPending ? 'Creating…' : 'Create lab'}
            </Button>
            <Link to="/catalog" className="btn btn-outline-secondary">
              Cancel
            </Link>
          </div>
        </Form>
      </div>
    </>
  )
}
