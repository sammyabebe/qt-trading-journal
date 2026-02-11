"use client"

import { useState, useMemo } from "react"
import { Badge } from "@/components/ui/badge"
import { ChevronDown, ChevronUp } from "lucide-react"

interface Trade {
  id: string
  symbol: string
  side: string
  quantity: number
  entry_price: number
  exit_price: number | null
  entry_date: string
  pnl: number | null
  status: string
}

export function TradesGrouped({ trades }: { trades: Trade[] }) {
  const [expandedMonths, setExpandedMonths] = useState<string[]>([])
  const [expandedWeeks, setExpandedWeeks] = useState<string[]>([])

  const groupedTrades = useMemo(() => {
    const groups: Record<string, Record<string, Trade[]>> = {}

    trades.forEach((trade) => {
      const date = new Date(trade.entry_date)
      const year = date.getFullYear()
      const month = date.getMonth()
      const monthKey = `${year}-${month}`
      const monthName = date.toLocaleDateString("en-US", { month: "long", year: "numeric" })

      const weekStart = new Date(date)
      weekStart.setDate(date.getDate() - date.getDay())
      const weekKey = weekStart.toISOString().split("T")[0]
      const weekNumber = Math.ceil((date.getDate() - date.getDay() + 1) / 7)

      if (!groups[monthName]) {
        groups[monthName] = {}
      }
      if (!groups[monthName][`Week ${weekNumber}`]) {
        groups[monthName][`Week ${weekNumber}`] = []
      }

      groups[monthName][`Week ${weekNumber}`].push(trade)
    })

    return groups
  }, [trades])

  const toggleMonth = (month: string) => {
    setExpandedMonths((prev) => (prev.includes(month) ? prev.filter((m) => m !== month) : [...prev, month]))
  }

  const toggleWeek = (week: string) => {
    setExpandedWeeks((prev) => (prev.includes(week) ? prev.filter((w) => w !== week) : [...prev, week]))
  }

  if (trades.length === 0) {
    return null
  }

  return (
    <div className="space-y-2">
      {Object.entries(groupedTrades).map(([month, weeks]) => (
        <div key={month} className="border rounded-lg">
          <button
            onClick={() => toggleMonth(month)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-muted/50 transition-colors"
          >
            <span className="font-semibold">{month}</span>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{Object.values(weeks).reduce((sum, w) => sum + w.length, 0)} trades</Badge>
              {expandedMonths.includes(month) ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </div>
          </button>

          {expandedMonths.includes(month) && (
            <div className="bg-muted/20 p-3 space-y-2 border-t">
              {Object.entries(weeks).map(([week, weekTrades]) => (
                <div key={week} className="border rounded bg-background">
                  <button
                    onClick={() => toggleWeek(week)}
                    className="w-full px-3 py-2 flex items-center justify-between hover:bg-muted/50 transition-colors text-sm"
                  >
                    <span className="font-medium">{week}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {weekTrades.length} trades
                      </Badge>
                      {expandedWeeks.includes(week) ? (
                        <ChevronUp className="h-3 w-3" />
                      ) : (
                        <ChevronDown className="h-3 w-3" />
                      )}
                    </div>
                  </button>

                  {expandedWeeks.includes(week) && (
                    <div className="bg-muted/10 p-3 border-t space-y-2">
                      {weekTrades.map((trade) => {
                        const isProfitable = (trade.pnl || 0) >= 0
                        return (
                          <div
                            key={trade.id}
                            className="flex items-center justify-between p-2 rounded border border-border/50 hover:bg-muted/20"
                          >
                            <div className="flex items-center gap-3">
                              <span className="font-mono font-semibold">{trade.symbol}</span>
                              <Badge variant={trade.side === "long" ? "default" : "secondary"} className="text-xs">
                                {trade.side === "long" ? "BUY" : "SELL"}
                              </Badge>
                            </div>
                            <div className={`font-semibold ${isProfitable ? "text-emerald-500" : "text-red-500"}`}>
                              {isProfitable ? "+" : ""}
                              {trade.pnl?.toFixed(2)}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
