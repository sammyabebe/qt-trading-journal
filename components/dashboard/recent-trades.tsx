"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react"
import { useState } from "react"
import { TradeStatusCard } from "./trade-status-card"

interface Trade {
  id: string
  symbol: string
  side: string
  pnl: number | null
  entry_date: string
  status: string
}

export function RecentTrades({ trades }: { trades: Trade[] }) {
  const [expandedTradeId, setExpandedTradeId] = useState<string | null>(trades.length > 0 ? trades[0].id : null)
  const [isCardExpanded, setIsCardExpanded] = useState(false)

  const formatCurrency = (value: number | null) => {
    if (value === null) return "-"
    const sign = value >= 0 ? "+" : ""
    return `${sign}$${value.toFixed(2)}`
  }

  const selectedTrade = trades.find((t) => t.id === expandedTradeId)

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setIsCardExpanded(!isCardExpanded)}>
            {isCardExpanded ? <ChevronUp className="h-5 w-5 shrink-0" /> : <ChevronDown className="h-5 w-5 shrink-0" />}
            <div>
              <CardTitle>Recent Trades</CardTitle>
              <CardDescription>Your latest trading activity</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
            {selectedTrade && <div className="hidden sm:block"><TradeStatusCard trade={selectedTrade} showHeaderButtons={true} /></div>}
            <Link
              href="/dashboard/trades"
              className="flex items-center gap-1 text-sm font-medium text-primary hover:underline whitespace-nowrap"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </CardHeader>
      {isCardExpanded && (
        <CardContent>
          {trades.length > 0 ? (
            <div className="space-y-4">
              {trades.map((trade) => (
                <Card key={trade.id} className="cursor-pointer transition-all hover:shadow-md">
                  <CardContent className="pt-6">
                    <div
                      className="flex items-center justify-between"
                      onClick={() => setExpandedTradeId(expandedTradeId === trade.id ? null : trade.id)}
                    >
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="font-medium">{trade.symbol}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(trade.entry_date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={trade.side === "long" ? "default" : "secondary"} className="capitalize">
                          {trade.side}
                        </Badge>
                        {trade.status === "closed" && trade.pnl !== null && (
                          <span className={trade.pnl >= 0 ? "font-medium text-green-500" : "font-medium text-red-500"}>
                            {formatCurrency(trade.pnl)}
                          </span>
                        )}
                        {trade.status === "open" && (
                          <Badge variant="outline" className="text-yellow-500">
                            Open
                          </Badge>
                        )}
                        {expandedTradeId === trade.id ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </div>
                    </div>

                    {expandedTradeId === trade.id && (
                      <div className="mt-4 pt-4 border-t border-border">
                        <TradeStatusCard trade={trade} />
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex h-[200px] items-center justify-center text-muted-foreground">No trades yet</div>
          )}
        </CardContent>
      )}
    </Card>
  )
}
