interface PageHeaderProps {
  title: string
  description?: string
}

export default function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="mb-4">
      <h1 className="h3 fw-semibold mb-1">{title}</h1>
      {description && <p className="text-secondary mb-0">{description}</p>}
    </div>
  )
}
