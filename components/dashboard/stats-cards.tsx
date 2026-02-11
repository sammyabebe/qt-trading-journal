import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Target, BarChart3 } from "lucide-react"

interface StatsCardsProps {
  stats: {
    totalPnL: number
    winRate: number
    totalTrades: number
    profitFactor: number
  }
}

export function StatsCards({ stats }: StatsCardsProps) {
  const formatCurrency = (value: number) => {
    const sign = value >= 0 ? "+" : ""
    return `${sign}$${value.toFixed(2)}`
  }

  const isProfitable = stats.totalPnL >= 0

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="transition-all duration-300 hover:scale-105 hover:shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total P&L</CardTitle>
          {isProfitable ? (
            <TrendingUp className="h-4 w-4 text-green-500 animate-pulse" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-500 animate-pulse" />
          )}
        </CardHeader>
        <CardContent>
          <div
            className={cn(
              "text-2xl font-bold animate-in fade-in-50 duration-500",
              isProfitable ? "text-green-500" : "text-red-500",
            )}
          >
            {formatCurrency(stats.totalPnL)}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">All time performance</p>
        </CardContent>
      </Card>

      <Card className="transition-all duration-300 hover:scale-105 hover:shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Win Rate</CardTitle>
          <Target className={cn("h-4 w-4", stats.winRate >= 50 ? "text-green-500" : "text-red-500")} />
        </CardHeader>
        <CardContent>
          <div
            className={cn(
              "text-2xl font-bold animate-in fade-in-50 duration-500",
              stats.winRate >= 50 ? "text-green-500" : "text-red-500",
            )}
          >
            {stats.winRate.toFixed(1)}%
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{stats.totalTrades} total trades</p>
        </CardContent>
      </Card>

      <Card className="transition-all duration-300 hover:scale-105 hover:shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Profit Factor</CardTitle>
          <BarChart3
            className={cn(
              "h-4 w-4",
              stats.profitFactor >= 1.5
                ? "text-green-500"
                : stats.profitFactor >= 1
                  ? "text-yellow-500"
                  : "text-red-500",
            )}
          />
        </CardHeader>
        <CardContent>
          <div
            className={cn(
              "text-2xl font-bold animate-in fade-in-50 duration-500",
              stats.profitFactor >= 1.5
                ? "text-green-500"
                : stats.profitFactor >= 1
                  ? "text-yellow-500"
                  : "text-red-500",
            )}
          >
            {stats.profitFactor.toFixed(2)}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Avg win / Avg loss ratio</p>
        </CardContent>
      </Card>

      <Card className="transition-all duration-300 hover:scale-105 hover:shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total Trades</CardTitle>
          <TrendingUp className="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold animate-in fade-in-50 duration-500">{stats.totalTrades}</div>
          <p className="mt-1 text-xs text-muted-foreground">Closed positions</p>
        </CardContent>
      </Card>
    </div>
  )
}

function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(" ")
}
