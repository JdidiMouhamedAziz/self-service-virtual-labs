import { useState } from 'react'
import { Button, Table } from 'react-bootstrap'
import QuotaFormModal from '../../components/admin/QuotaFormModal'
import ErrorState from '../../components/common/ErrorState'
import LoadingState from '../../components/common/LoadingState'
import PageHeader from '../../components/common/PageHeader'
import { useUserQuotas } from '../../hooks/useUserQuotas'
import type { UserQuota } from '../../types/quota'

export default function QuotasPage() {
  const quotas = useUserQuotas()
  const [editing, setEditing] = useState<UserQuota | null>(null)

  return (
    <>
      <PageHeader title="Quotas" description="Set the limits for each user." />

      {quotas.isPending && <LoadingState label="Loading quotas…" />}
      {quotas.isError && <ErrorState message="Quotas could not be loaded." onRetry={() => void quotas.refetch()} />}

      {quotas.data && (
        <div className="app-panel">
          <Table responsive hover className="mb-0 align-middle">
            <thead>
              <tr>
                <th>User</th>
                <th>Labs</th>
                <th>CPU</th>
                <th>RAM</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {quotas.data.map((quota) => (
                <tr key={quota.userId}>
                  <td>{quota.email}</td>
                  <td className="text-nowrap">
                    {quota.usedLabs} / {quota.maxLabs}
                  </td>
                  <td className="text-nowrap">
                    {quota.usedCpu} / {quota.maxCpu}
                  </td>
                  <td className="text-nowrap">
                    {quota.usedRamGb} / {quota.maxRamGb} GB
                  </td>
                  <td className="text-end">
                    <Button size="sm" variant="outline-secondary" onClick={() => setEditing(quota)}>
                      Edit<span className="visually-hidden"> quota for {quota.email}</span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      {editing && <QuotaFormModal quota={editing} onClose={() => setEditing(null)} />}
    </>
  )
}
