import { useState } from 'react'
import { Button, Form, Modal, Spinner } from 'react-bootstrap'

interface DeleteLabModalProps {
  labName: string
  isDeleting: boolean
  onCancel: () => void
  onConfirm: (keepData: boolean) => void
}

export default function DeleteLabModal({ labName, isDeleting, onCancel, onConfirm }: DeleteLabModalProps) {
  // Keeping the data is the safe default.
  const [keepData, setKeepData] = useState(true)

  return (
    <Modal show centered onHide={isDeleting ? undefined : onCancel} aria-labelledby="delete-lab-title">
      <Modal.Header closeButton={!isDeleting}>
        <Modal.Title id="delete-lab-title" className="h5">
          Delete this lab?
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="text-break">
          <strong>{labName}</strong> will be removed.
        </p>
        <Form.Check
          id="keep-data"
          label="Keep the lab's data"
          checked={keepData}
          disabled={isDeleting}
          onChange={(event) => setKeepData(event.target.checked)}
        />
        {!keepData && <p className="text-danger small mt-2 mb-0">The data will be deleted permanently.</p>}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onCancel} disabled={isDeleting}>
          Cancel
        </Button>
        <Button variant="danger" onClick={() => onConfirm(keepData)} disabled={isDeleting}>
          {isDeleting && <Spinner animation="border" size="sm" className="me-2" aria-hidden="true" />}
          {isDeleting ? 'Deleting…' : 'Delete lab'}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}
