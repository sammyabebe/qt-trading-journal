"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Target, Award, AlertTriangle, Clock } from "lucide-react"

interface Trade {
  pnl: number
  entry_date: string
  exit_date: string
}

export function AdvancedStatsGrid({ trades }: { trades: Trade[] }) {
  const winningTrades = trades.filter((t) => t.pnl > 0)
  const losingTrades = trades.filter((t) => t.pnl < 0)

  const totalWins = winningTrades.reduce((sum, t) => sum + t.pnl, 0)
  const totalLosses = Math.abs(losingTrades.reduce((sum, t) => sum + t.pnl, 0))
  const profitFactor = totalLosses > 0 ? totalWins / totalLosses : 0

  const avgWin = winningTrades.length > 0 ? totalWins / winningTrades.length : 0
  const avgLoss = losingTrades.length > 0 ? totalLosses / losingTrades.length : 0

  const largestWin = Math.max(...trades.map((t) => t.pnl), 0)
  const largestLoss = Math.min(...trades.map((t) => t.pnl), 0)

  // Calculate average hold time
  const avgHoldTime =
    trades.reduce((sum, t) => {
      const entry = new Date(t.entry_date).getTime()
      const exit = new Date(t.exit_date).getTime()
      return sum + (exit - entry)
    }, 0) /
    trades.length /
    (1000 * 60 * 60 * 24) // Convert to days

  const stats = [
    {
      title: "Profit Factor",
      value: profitFactor.toFixed(2),
      description: "Ratio of gross profit to gross loss",
      icon: Award,
      color: profitFactor >= 2 ? "text-green-500" : profitFactor >= 1 ? "text-yellow-500" : "text-red-500",
    },
    {
      title: "Average Win",
      value: `$${avgWin.toFixed(2)}`,
      description: "Average profit per winning trade",
      icon: TrendingUp,
      color: "text-green-500",
    },
    {
      title: "Average Loss",
      value: `$${avgLoss.toFixed(2)}`,
      description: "Average loss per losing trade",
      icon: TrendingDown,
      color: "text-red-500",
    },
    {
      title: "Largest Win",
      value: `$${largestWin.toFixed(2)}`,
      description: "Your best trade",
      icon: Target,
      color: "text-green-500",
    },
    {
      title: "Largest Loss",
      value: `$${Math.abs(largestLoss).toFixed(2)}`,
      description: "Your worst trade",
      icon: AlertTriangle,
      color: "text-red-500",
    },
    {
      title: "Avg Hold Time",
      value: `${avgHoldTime.toFixed(1)}d`,
      description: "Average days per trade",
      icon: Clock,
      color: "text-blue-500",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
