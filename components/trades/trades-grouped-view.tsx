"use client"

import { useState } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface Trade {
  id: string
  symbol: string
  side: string
  entry_price: number
  exit_price: number | null
  entry_date: string
  pnl: number | null
  status: string
  trading_accounts?: {
    name: string
  }
}

interface GroupedTrades {
  [month: string]: {
    [week: string]: Trade[]
  }
}

const getWeekNumber = (date: Date): number => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

const groupTradesByMonthWeek = (trades: Trade[]): GroupedTrades => {
  const grouped: GroupedTrades = {}

  trades.forEach((trade) => {
    const date = new Date(trade.entry_date)
    const month = date.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    const week = getWeekNumber(date)
    const weekLabel = `Week ${week}`

    if (!grouped[month]) {
      grouped[month] = {}
    }
    if (!grouped[month][weekLabel]) {
      grouped[month][weekLabel] = []
    }

    grouped[month][weekLabel].push(trade)
  })

  return grouped
}

export function TradesGroupedView({ trades }: { trades: Trade[] }) {
  const router = useRouter()
  const [expandedMonths, setExpandedMonths] = useState<Set<string>>(
    new Set(trades.length > 0 ? [Object.keys(groupTradesByMonthWeek(trades))[0]] : []),
  )
  const [expandedWeeks, setExpandedWeeks] = useState<Set<string>>(new Set())
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const grouped = groupTradesByMonthWeek(trades)

  const toggleMonth = (month: string) => {
    const newExpanded = new Set(expandedMonths)
    if (newExpanded.has(month)) {
      newExpanded.delete(month)
    } else {
      newExpanded.add(month)
    }
    setExpandedMonths(newExpanded)
  }

  const toggleWeek = (weekKey: string) => {
    const newExpanded = new Set(expandedWeeks)
    if (newExpanded.has(weekKey)) {
      newExpanded.delete(weekKey)
    } else {
      newExpanded.add(weekKey)
    }
    setExpandedWeeks(newExpanded)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return
    setDeletingId(id)
    const supabase = createClient()
    await supabase.from("trades").delete().eq("id", id)
    router.refresh()
    setDeletingId(null)
  }

  const formatCurrency = (value: number | null) => {
    if (value === null) return "-"
    return `$${value.toFixed(2)}`
  }

  const formatPnL = (value: number | null) => {
    if (value === null) return "-"
    const sign = value >= 0 ? "+" : ""
    return `${sign}$${value.toFixed(2)}`
  }

  if (trades.length === 0) {
    return (
      <Card>
        <CardContent className="flex h-[400px] items-center justify-center">
          <div className="text-center">
            <p className="text-lg font-medium">No trades yet</p>
            <p className="text-sm text-muted-foreground">Start by adding your first trade</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-2">
      {Object.entries(grouped).map(([month, weeks]) => (
        <div key={month} className="border border-border/50 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleMonth(month)}
            className="w-full flex items-center gap-3 px-4 py-3 bg-muted/50 hover:bg-muted transition-colors"
          >
            {expandedMonths.has(month) ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
            <h3 className="font-semibold text-sm">{month}</h3>
            <span className="ml-auto text-xs text-muted-foreground">
              {Object.values(weeks).reduce((sum, t) => sum + t.length, 0)} trades
            </span>
          </button>

          {expandedMonths.has(month) && (
            <div className="divide-y divide-border/30">
              {Object.entries(weeks).map(([weekLabel, weekTrades]) => {
                const weekKey = `${month}-${weekLabel}`
                return (
                  <div key={weekKey} className="overflow-x-auto">
                    <button
                      onClick={() => toggleWeek(weekKey)}
                      className="w-full flex items-center gap-3 px-6 py-2.5 bg-muted/25 hover:bg-muted/40 transition-colors text-sm"
                    >
                      {expandedWeeks.has(weekKey) ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className="font-medium text-xs text-muted-foreground">{weekLabel}</span>
                      <span className="ml-auto text-xs text-muted-foreground">{weekTrades.length} trades</span>
                    </button>

                    {expandedWeeks.has(weekKey) && (
                      <div className="divide-y divide-border/20">
                        {weekTrades.map((trade) => {
                          const isProfitable = trade.pnl !== null && trade.pnl >= 0
                          const pnlColor = isProfitable ? "text-emerald-500" : "text-red-500"
                          return (
                            <div key={trade.id} className="px-8 py-3 hover:bg-muted/10 transition-colors">
                              <div className="flex items-center justify-between gap-4 text-sm min-w-max">
                                <div className="flex items-center gap-3 flex-shrink-0">
                                  <span className="text-xs text-muted-foreground w-16">
                                    {new Date(trade.entry_date).toLocaleDateString("en-US", {
                                      month: "2-digit",
                                      day: "2-digit",
                                    })}
                                  </span>
                                  <Badge variant="outline" className="text-xs">
                                    {trade.symbol}
                                  </Badge>
                                  <Badge
                                    variant={trade.side === "long" ? "default" : "secondary"}
                                    className="text-xs h-5"
                                  >
                                    {trade.side === "long" ? "Buy" : "Sell"}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">
                                    {trade.trading_accounts?.name || "-"}
                                  </span>
                                </div>

                                <div className="flex items-center gap-4 flex-shrink-0">
                                  <div className="text-right">
                                    <div className="text-xs text-muted-foreground">
                                      Entry: {formatCurrency(trade.entry_price)}
                                    </div>
                                    <div className={`text-xs font-semibold ${pnlColor}`}>{formatPnL(trade.pnl)}</div>
                                  </div>
                                  <div className="flex gap-1">
                                    <Button asChild variant="ghost" size="sm" className="h-6 px-2 text-xs">
                                      <Link href={`/dashboard/trades/${trade.id}`}>View</Link>
                                    </Button>
                                    <Button asChild variant="ghost" size="sm" className="h-6 px-2 text-xs">
                                      <Link href={`/dashboard/trades/${trade.id}/edit`}>Edit</Link>
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-6 px-2 text-xs"
                                      onClick={() => handleDelete(trade.id)}
                                      disabled={deletingId === trade.id}
                                    >
                                      Delete
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
