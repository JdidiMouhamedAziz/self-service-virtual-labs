import { ProgressBar } from 'react-bootstrap'
import type { QuotaUsage } from '../../types/lab'

export default function QuotaPanel({ quota }: { quota: QuotaUsage }) {
  const rows = [
    { label: 'Labs', used: quota.usedLabs, max: quota.maxLabs, unit: '' },
    { label: 'CPU', used: quota.usedCpu, max: quota.maxCpu, unit: '' },
    { label: 'RAM', used: quota.usedRamGb, max: quota.maxRamGb, unit: ' GB' },
  ]

  return (
    <section className="app-panel h-100 p-4">
      <h2 className="h5 mb-3">Quota usage</h2>
      {rows.map(({ label, used, max, unit }) => (
        <div key={label} className="mb-3">
          <div className="d-flex justify-content-between small mb-1">
            <span>{label}</span>
            <span className="text-secondary">
              {used} of {max}
              {unit}
            </span>
          </div>
          <ProgressBar
            // A limit of 0 means nothing is allowed: show a full bar.
            now={max === 0 ? 1 : used}
            max={Math.max(max, 1)}
            variant={used >= max ? 'warning' : 'primary'}
            aria-label={`${label} quota used`}
            style={{ height: '0.5rem' }}
          />
        </div>
      ))}
    </section>
  )
}
