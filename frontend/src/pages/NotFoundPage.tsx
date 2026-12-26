import { Link } from 'react-router'
import EmptyState from '../components/common/EmptyState'

export default function NotFoundPage() {
  return (
    <EmptyState
      title="Page not found"
      message="This address does not match any page."
      action={<Link to="/dashboard">Back to the dashboard</Link>}
    />
  )
}
