import { Col, Row } from 'react-bootstrap'
import { Link } from 'react-router'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import LoadingState from '../../components/common/LoadingState'
import PageHeader from '../../components/common/PageHeader'
import QuotaPanel from '../../components/dashboard/QuotaPanel'
import RecentLabs from '../../components/dashboard/RecentLabs'
import StatCard from '../../components/dashboard/StatCard'
import { useQuota } from '../../hooks/useCatalog'
import { useLabs } from '../../hooks/useLabs'

export default function DashboardPage() {
  const labs = useLabs()
  const quota = useQuota()

  const header = <PageHeader title="Dashboard" description="Overview of your laboratories." />

  if (labs.isPending || quota.isPending) {
    return (
      <>
        {header}
        <LoadingState label="Loading dashboard…" />
      </>
    )
  }

  if (labs.isError || quota.isError) {
    return (
      <>
        {header}
        <ErrorState
          message="The dashboard could not be loaded."
          onRetry={() => {
            void labs.refetch()
            void quota.refetch()
          }}
        />
      </>
    )
  }

  const running = labs.data.filter((lab) => lab.status === 'running').length

  return (
    <>
      {header}
      <Row xs={1} sm={3} className="g-3 mb-3">
        <Col>
          <StatCard label="Total labs" value={labs.data.length} />
        </Col>
        <Col>
          <StatCard label="Running" value={running} />
        </Col>
        <Col>
          <StatCard label="Stopped" value={labs.data.length - running} />
        </Col>
      </Row>

      <Row className="g-3">
        <Col lg={7}>
          {labs.data.length === 0 ? (
            <EmptyState
              title="No labs yet"
              message="Create your first lab from the catalog."
              action={
                <Link to="/catalog" className="btn btn-primary">
                  Open the catalog
                </Link>
              }
            />
          ) : (
            <RecentLabs labs={labs.data} />
          )}
        </Col>
        <Col lg={5}>
          <QuotaPanel quota={quota.data} />
        </Col>
      </Row>
    </>
  )
}
