"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Cell } from "recharts"
import { CustomTooltip } from "@/components/dashboard/custom-tooltip"

interface Trade {
  pnl: number
  entry_date: string
}

export function MonthlyPerformanceChart({ trades }: { trades: Trade[] }) {
  // Group trades by month
  const monthlyData = trades.reduce(
    (acc, trade) => {
      const date = new Date(trade.entry_date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
      const monthLabel = date.toLocaleDateString("en-US", { month: "short", year: "numeric" })

      if (!acc[monthKey]) {
        acc[monthKey] = { month: monthLabel, pnl: 0 }
      }
      acc[monthKey].pnl += trade.pnl || 0

      return acc
    },
    {} as Record<string, { month: string; pnl: number }>,
  )

  const data = Object.values(monthlyData)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Performance</CardTitle>
        <CardDescription>Profit and loss by month</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" opacity={0.3} />
              <XAxis
                dataKey="month"
                className="text-foreground"
                tick={{ fill: "currentColor", className: "fill-foreground" }}
                style={{ fontSize: 12 }}
              />
              <YAxis
                className="text-foreground"
                tick={{ fill: "currentColor", className: "fill-foreground" }}
                style={{ fontSize: 12 }}
              />
              <Tooltip content={<CustomTooltip formatter={(value: number) => `$${value.toFixed(2)}`} />} />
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
