import { useState } from 'react'
import type { FormEvent } from 'react'
import { Alert, Button, Form, Spinner } from 'react-bootstrap'
import { Navigate, useLocation } from 'react-router'
import LoadingState from '../../components/common/LoadingState'
import Brand from '../../components/layout/Brand'
import { useAuth } from '../../hooks/useAuth'
import { MOCK_PASSWORD, mockUsers } from '../../services/mockAuthService'

interface FieldErrors {
  email?: string
  password?: string
}

function validate(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {}
  if (!email.trim()) errors.email = 'Enter your email.'
  else if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter a valid email address.'
  if (!password) errors.password = 'Enter your password.'
  return errors
}

export default function LoginPage() {
  const { user, isRestoring, login } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  if (isRestoring) return <LoadingState />
  if (user) return <Navigate to={redirectTo} replace />

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validate(email, password)
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      await login({ email, password })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Sign-in failed.')
      setIsSubmitting(false)
    }
  }

  return (
    <main className="app-shell d-flex align-items-center justify-content-center p-3">
      <div className="app-panel p-4 w-100" style={{ maxWidth: '24rem' }}>
        <div className="d-flex justify-content-center fw-semibold mb-3">
          <Brand />
        </div>
        <h1 className="h4 text-center mb-4">Sign in</h1>

        {formError && <Alert variant="danger">{formError}</Alert>}

        <Form noValidate onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="email">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              isInvalid={Boolean(errors.email)}
            />
            <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-4" controlId="password">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              isInvalid={Boolean(errors.password)}
            />
            <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
          </Form.Group>

          <Button type="submit" className="w-100" disabled={isSubmitting}>
            {isSubmitting && <Spinner animation="border" size="sm" className="me-2" aria-hidden="true" />}
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </Form>

        <Alert variant="warning" className="small mt-4 mb-0">
          <strong>Mock mode.</strong> Password: <code>{MOCK_PASSWORD}</code>
          <ul className="mb-0 mt-1 ps-3">
            {mockUsers.map((mock) => (
              <li key={mock.id}>{mock.email}</li>
            ))}
          </ul>
        </Alert>
      </div>
    </main>
  )
}
