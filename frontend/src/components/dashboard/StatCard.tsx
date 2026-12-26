export default function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="app-panel h-100 p-3">
      <div className="small text-secondary">{label}</div>
      <div className="h3 fw-semibold mb-0">{value}</div>
    </div>
  )
}
