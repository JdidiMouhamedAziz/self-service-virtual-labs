import { Link } from 'react-router'
import Brand from '../../components/layout/Brand'

export default function LoginPage() {
  return (
    <main className="app-shell d-flex align-items-center justify-content-center p-3">
      <div className="app-panel p-4 w-100 text-center" style={{ maxWidth: '24rem' }}>
        <div className="d-flex justify-content-center fw-semibold mb-3">
          <Brand />
        </div>
        <h1 className="h4">Sign in</h1>
        <p className="text-secondary">The sign-in form is not built yet.</p>
        <Link to="/dashboard">Go to the dashboard</Link>
      </div>
    </main>
  )
}
