import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Col, Form, Modal, Row, Spinner } from 'react-bootstrap'
import { useSaveTemplate } from '../../hooks/useCatalog'
import type { LabCategory, LabTemplate } from '../../types/lab'

interface TemplateFormModalProps {
  template?: LabTemplate
  categories: LabCategory[]
  onClose: () => void
}

const sizeFields = [
  { key: 'cpu', label: 'CPU' },
  { key: 'ramGb', label: 'RAM (GB)' },
  { key: 'storageGb', label: 'Storage (GB)' },
] as const

export default function TemplateFormModal({ template, categories, onClose }: TemplateFormModalProps) {
  const save = useSaveTemplate()
  const [submitted, setSubmitted] = useState(false)
  const [values, setValues] = useState({
    name: template?.name ?? '',
    categoryId: template?.categoryId ?? categories[0]?.id ?? '',
    provider: template?.provider ?? ('docker' as LabTemplate['provider']),
    imageName: template?.imageName ?? '',
    cpu: String(template?.resources.cpu ?? 1),
    ramGb: String(template?.resources.ramGb ?? 1),
    storageGb: String(template?.resources.storageGb ?? 5),
  })

  const set = (key: keyof typeof values, value: string) => setValues((current) => ({ ...current, [key]: value }))
  const isPositiveInteger = (value: string) => Number.isInteger(Number(value)) && Number(value) > 0

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    const valid =
      values.name.trim() && values.imageName.trim() && sizeFields.every(({ key }) => isPositiveInteger(values[key]))
    if (!valid) return

    save.mutate(
      {
        id: template?.id,
        name: values.name,
        categoryId: values.categoryId,
        provider: values.provider,
        imageName: values.imageName.trim(),
        isActive: template?.isActive ?? true,
        resources: { cpu: Number(values.cpu), ramGb: Number(values.ramGb), storageGb: Number(values.storageGb) },
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Modal show centered onHide={onClose} aria-labelledby="template-form-title">
      <Form noValidate onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title id="template-form-title" className="h5">
            {template ? 'Edit template' : 'New template'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {save.isError && <Alert variant="danger">{save.error.message}</Alert>}

          <Form.Group className="mb-3" controlId="template-name">
            <Form.Label>Name</Form.Label>
            <Form.Control
              value={values.name}
              onChange={(event) => set('name', event.target.value)}
              isInvalid={submitted && !values.name.trim()}
            />
            <Form.Control.Feedback type="invalid">Enter a name.</Form.Control.Feedback>
          </Form.Group>

          <Row className="mb-3 g-3">
            <Col sm={7}>
              <Form.Group controlId="template-category">
                <Form.Label>Category</Form.Label>
                <Form.Select value={values.categoryId} onChange={(event) => set('categoryId', event.target.value)}>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col sm={5}>
              <Form.Group controlId="template-provider">
                <Form.Label>Provider</Form.Label>
                <Form.Select value={values.provider} onChange={(event) => set('provider', event.target.value)}>
                  <option value="docker">Docker</option>
                  <option value="proxmox">Proxmox</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3" controlId="template-image">
            <Form.Label>Image name</Form.Label>
            <Form.Control
              value={values.imageName}
              onChange={(event) => set('imageName', event.target.value)}
              isInvalid={submitted && !values.imageName.trim()}
            />
            <Form.Control.Feedback type="invalid">Enter an image name.</Form.Control.Feedback>
          </Form.Group>

          <Row className="g-3">
            {sizeFields.map(({ key, label }) => (
              <Col key={key} sm={4}>
                <Form.Group controlId={`template-${key}`}>
                  <Form.Label>{label}</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    value={values[key]}
                    onChange={(event) => set(key, event.target.value)}
                    isInvalid={submitted && !isPositiveInteger(values[key])}
                  />
                  <Form.Control.Feedback type="invalid">Whole number above 0.</Form.Control.Feedback>
                </Form.Group>
              </Col>
            ))}
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending && <Spinner animation="border" size="sm" className="me-2" aria-hidden="true" />}
            Save
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
