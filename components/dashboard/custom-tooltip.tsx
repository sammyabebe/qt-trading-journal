"use client"

interface CustomTooltipProps {
  active?: boolean
  payload?: any[]
  label?: string
  formatter?: (value: number, name: string, entry: any) => string
}

export function CustomTooltip({ active, payload, label, formatter }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null

  return (
    <div className="rounded-xl border-2 border-primary/20 bg-card/95 backdrop-blur-sm p-4 shadow-2xl">
      <p className="text-sm font-bold text-foreground mb-2">{label}</p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full shadow-md" style={{ backgroundColor: entry.color }} />
            <span className="text-sm text-muted-foreground">{entry.name}:</span>
          </div>
          <span className="text-sm font-semibold" style={{ color: entry.color }}>
            {formatter ? formatter(entry.value, entry.name, entry) : entry.value}
          </span>
        </div>
      ))}
    </div>
  )
}
