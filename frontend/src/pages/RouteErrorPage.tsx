import ErrorState from '../components/common/ErrorState'

export default function RouteErrorPage() {
  return (
    <main className="app-content">
      <ErrorState message="Something went wrong while displaying this page." onRetry={() => window.location.reload()} />
    </main>
  )
}
