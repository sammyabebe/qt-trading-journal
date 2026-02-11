"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Cell } from "recharts"
import { CustomTooltip } from "@/components/dashboard/custom-tooltip"

interface Trade {
  pnl: number
  entry_date: string
}

export function HourlyPerformanceChart({ trades }: { trades: Trade[] }) {
  // Group trades by hour
  const hourlyData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    pnl: 0,
    count: 0,
  }))

  trades.forEach((trade) => {
    const hour = new Date(trade.entry_date).getHours()
    hourlyData[hour].pnl += trade.pnl || 0
    hourlyData[hour].count += 1
  })

  // Filter out hours with no trades
  const data = hourlyData.filter((d) => d.count > 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance by Hour</CardTitle>
        <CardDescription>When do you trade best?</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" opacity={0.3} />
              <XAxis
                dataKey="hour"
                className="text-foreground"
                tick={{ fill: "currentColor", className: "fill-foreground" }}
                style={{ fontSize: 12 }}
              />
              <YAxis
                className="text-foreground"
                tick={{ fill: "currentColor", className: "fill-foreground" }}
                style={{ fontSize: 12 }}
              />
              <Tooltip
                content={
                  <CustomTooltip
                    formatter={(value: number, name: string, entry: any) => {
                      const count = entry?.payload?.count || 0
                      return `$${value.toFixed(2)} (${count} trades)`
                    }}
                  />
                }
              />
              <Bar dataKey="pnl" radius={[8, 8, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? "#22c55e" : "#ef4444"} />
                ))}
              </Bar>
            </BarChart>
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
