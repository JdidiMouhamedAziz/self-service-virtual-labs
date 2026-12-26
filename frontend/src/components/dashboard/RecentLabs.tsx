import { Link } from 'react-router'
import { useTemplates } from '../../hooks/useCatalog'
import type { Lab } from '../../types/lab'
import StatusBadge from '../laboratories/StatusBadge'

const LIMIT = 3

export default function RecentLabs({ labs }: { labs: Lab[] }) {
  const templates = useTemplates()
  const recent = [...labs].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, LIMIT)

  return (
    <section className="app-panel h-100 p-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h5 mb-0">Recent labs</h2>
        <Link to="/labs" className="small">
          View all
        </Link>
      </div>
      <ul className="list-unstyled mb-0">
        {recent.map((lab) => (
          <li key={lab.id} className="d-flex justify-content-between align-items-center gap-3 py-2 border-top">
            <div className="text-break">
              <Link to={`/labs/${lab.id}`}>{lab.name}</Link>
              <div className="small text-secondary">
                {templates.data?.find((item) => item.id === lab.templateId)?.name}
              </div>
            </div>
            <StatusBadge status={lab.status} />
          </li>
        ))}
      </ul>
    </section>
  )
}
