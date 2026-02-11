"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts"
import { CustomTooltip } from "@/components/dashboard/custom-tooltip"

interface Trade {
  pnl: number
  entry_date: string
}

export function DrawdownChart({ trades }: { trades: Trade[] }) {
  const sortedTrades = [...trades].sort((a, b) => new Date(a.entry_date).getTime() - new Date(b.entry_date).getTime())

  let cumulativePnL = 0
  let peak = 0
  const data = sortedTrades.map((trade) => {
    cumulativePnL += trade.pnl || 0
    peak = Math.max(peak, cumulativePnL)
    const drawdown = ((cumulativePnL - peak) / Math.max(peak, 1)) * 100

    return {
      date: new Date(trade.entry_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      drawdown: drawdown,
    }
  })

  const maxDrawdown = Math.min(...data.map((d) => d.drawdown), 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Drawdown Analysis</CardTitle>
        <CardDescription>Max drawdown: {maxDrawdown.toFixed(2)}%</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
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
                tickFormatter={(value) => `${value.toFixed(0)}%`}
              />
              <Tooltip content={<CustomTooltip formatter={(value: number) => `${value.toFixed(2)}%`} />} />
              <Area
                type="monotone"
                dataKey="drawdown"
                stroke="#ef4444"
                fillOpacity={1}
                fill="url(#drawdownGradient)"
                name="Drawdown"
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
