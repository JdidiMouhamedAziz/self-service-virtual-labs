import { Link } from 'react-router'
import type { LabTemplate } from '../../types/lab'
import ResourceList from './ResourceList'

export default function TemplateCard({ template }: { template: LabTemplate }) {
  return (
    <article className="app-panel h-100 p-3 d-flex flex-column gap-3">
      <div>
        <h2 className="h5 mb-1">{template.name}</h2>
        <ResourceList resources={template.resources} />
      </div>
      <Link to={`/catalog/${template.id}/create`} className="btn btn-primary btn-sm mt-auto align-self-start">
        Create lab<span className="visually-hidden"> with {template.name}</span>
      </Link>
    </article>
  )
}
