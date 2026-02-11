"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ResponsiveContainer, XAxis, YAxis, CartesianGrid, Area, AreaChart, Tooltip } from "recharts"
import { CustomTooltip } from "./custom-tooltip"

interface Trade {
  entry_date: string
  pnl: number
}

export function EquityCurveChart({ trades }: { trades: Trade[] }) {
  // Sort trades by date and calculate cumulative P&L
  const sortedTrades = [...trades].sort((a, b) => new Date(a.entry_date).getTime() - new Date(b.entry_date).getTime())

  let cumulativePnL = 0
  const data = sortedTrades.map((trade) => {
    cumulativePnL += trade.pnl || 0
    return {
      date: new Date(trade.entry_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      equity: cumulativePnL,
    }
  })

  // Add starting point
  if (data.length > 0) {
    data.unshift({ date: "Start", equity: 0 })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Equity Curve</CardTitle>
        <CardDescription>Your account balance over time</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" opacity={0.3} />
              <XAxis
                dataKey="date"
                className="text-foreground"
                tick={{ fill: "currentColor", className: "fill-foreground" }}
                style={{ fontSize: 12 }}
              />
              <YAxis
                className="text-foreground"
                tick={{ fill: "currentColor", className: "fill-foreground" }}
                style={{ fontSize: 12 }}
                tickFormatter={(value) => `$${value.toFixed(0)}`}
              />
              <Tooltip content={<CustomTooltip formatter={(value: number) => `$${value.toFixed(2)}`} />} />
              <Area
                type="monotone"
                dataKey="equity"
                stroke="#22c55e"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#equityGradient)"
                name="Equity"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-[300px] items-center justify-center text-muted-foreground">
            No trade data available
          </div>
        )}
      </CardContent>
    </Card>
  )
}
