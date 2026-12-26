import type { LabTemplate } from '../../types/lab'

export default function ResourceList({ resources }: { resources: LabTemplate['resources'] }) {
  return (
    <p className="text-secondary small mb-0">
      {resources.cpu} CPU · {resources.ramGb} GB RAM · {resources.storageGb} GB storage
    </p>
  )
}
