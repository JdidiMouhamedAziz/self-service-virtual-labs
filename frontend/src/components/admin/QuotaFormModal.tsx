import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Col, Form, Modal, Row, Spinner } from 'react-bootstrap'
import { useUpdateLimits } from '../../hooks/useUserQuotas'
import type { UserQuota } from '../../types/quota'

const fields = [
  { key: 'maxLabs', usedKey: 'usedLabs', label: 'Labs' },
  { key: 'maxCpu', usedKey: 'usedCpu', label: 'CPU' },
  { key: 'maxRamGb', usedKey: 'usedRamGb', label: 'RAM (GB)' },
] as const

const isValid = (value: string) => /^\d+$/.test(value)

export default function QuotaFormModal({ quota, onClose }: { quota: UserQuota; onClose: () => void }) {
  const update = useUpdateLimits()
  const [values, setValues] = useState({
    maxLabs: String(quota.maxLabs),
    maxCpu: String(quota.maxCpu),
    maxRamGb: String(quota.maxRamGb),
  })

  const allValid = fields.every(({ key }) => isValid(values[key]))
  const belowUsage = fields.some(({ key, usedKey }) => isValid(values[key]) && Number(values[key]) < quota[usedKey])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!allValid) return
    update.mutate(
      {
        userId: quota.userId,
        limits: {
          maxLabs: Number(values.maxLabs),
          maxCpu: Number(values.maxCpu),
          maxRamGb: Number(values.maxRamGb),
        },
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Modal show centered onHide={onClose} aria-labelledby="quota-form-title">
      <Form noValidate onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title id="quota-form-title" className="h5 text-break">
            Quota for {quota.email}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {update.isError && <Alert variant="danger">{update.error.message}</Alert>}
          <Row className="g-3">
            {fields.map(({ key, usedKey, label }) => (
              <Col key={key} sm={4}>
                <Form.Group controlId={`quota-${key}`}>
                  <Form.Label>{label}</Form.Label>
                  <Form.Control
                    type="number"
                    min={0}
                    value={values[key]}
                    onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))}
                    isInvalid={!isValid(values[key])}
                  />
                  <Form.Control.Feedback type="invalid">Whole number, 0 or more.</Form.Control.Feedback>
                  <Form.Text>Used: {quota[usedKey]}</Form.Text>
                </Form.Group>
              </Col>
            ))}
          </Row>
          {belowUsage && (
            <Alert variant="warning" className="small mt-3 mb-0">
              A limit is below current usage. Existing labs stay, but the user cannot create new ones.
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!allValid || update.isPending}>
            {update.isPending && <Spinner animation="border" size="sm" className="me-2" aria-hidden="true" />}
            Save
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
