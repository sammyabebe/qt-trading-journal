"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Activity, Target } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface Trade {
  id: string
  pnl: number | null
  entry_date: string
  status: string
}

interface TodayPerformanceProps {
  trades: Trade[]
}

export function TodayPerformance({ trades }: TodayPerformanceProps) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const todayTrades = trades.filter((trade) => {
    const tradeDate = new Date(trade.entry_date)
    tradeDate.setHours(0, 0, 0, 0)
    return tradeDate.getTime() === today.getTime() && trade.status === "closed"
  })

  const todayPnL = todayTrades.reduce((sum, t) => sum + (t.pnl || 0), 0)
  const todayWins = todayTrades.filter((t) => (t.pnl || 0) > 0).length
  const todayLosses = todayTrades.filter((t) => (t.pnl || 0) < 0).length
  const todayWinRate = todayTrades.length > 0 ? (todayWins / todayTrades.length) * 100 : 0

  const isPositive = todayPnL > 0
  const isNegative = todayPnL < 0

  return (
    <Card className="border-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Today's Performance</CardTitle>
          <Badge variant={isPositive ? "default" : isNegative ? "destructive" : "secondary"}>
            {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {/* Today's PnL */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {isPositive ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : isNegative ? (
                <TrendingDown className="h-4 w-4 text-red-500" />
              ) : (
                <Activity className="h-4 w-4" />
              )}
              <span>P&L</span>
            </div>
            <div
              className={`text-2xl font-bold ${
                isPositive ? "text-green-600" : isNegative ? "text-red-600" : "text-muted-foreground"
              }`}
            >
              ${todayPnL.toFixed(2)}
            </div>
          </div>

          {/* Today's Trades */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Activity className="h-4 w-4" />
              <span>Trades</span>
            </div>
            <div className="text-2xl font-bold">{todayTrades.length}</div>
          </div>

          {/* Today's Win Rate */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Target className="h-4 w-4" />
              <span>Win Rate</span>
            </div>
            <div className="text-2xl font-bold">{todayTrades.length > 0 ? `${todayWinRate.toFixed(0)}%` : "N/A"}</div>
          </div>

          {/* Today's W/L */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Activity className="h-4 w-4" />
              <span>W/L</span>
            </div>
            <div className="text-2xl font-bold">
              <span className="text-green-600">{todayWins}</span>
              <span className="text-muted-foreground">/</span>
              <span className="text-red-600">{todayLosses}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
