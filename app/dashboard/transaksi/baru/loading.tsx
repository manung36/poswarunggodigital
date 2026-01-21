export default function Loading() {
  return (
    <div className="grid gap-6 p-4 md:grid-cols-3 md:p-8">
      {/* Left: Product Selection */}
      <div className="md:col-span-2 space-y-4">
        <div className="rounded-lg border border-border bg-card p-6">
          <div className="h-6 w-32 bg-muted rounded mb-4 animate-pulse" />
          <div className="h-4 w-48 bg-muted rounded mb-6 animate-pulse" />
          <div className="h-10 w-full bg-muted rounded mb-4 animate-pulse" />
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 bg-muted rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>

      {/* Right: Cart & Payment */}
      <div className="space-y-4">
        <div className="rounded-lg border border-border bg-card p-6">
          <div className="h-6 w-24 bg-muted rounded mb-4 animate-pulse" />
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 bg-muted rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
