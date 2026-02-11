"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Cell, Pie, PieChart, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { CustomTooltip } from "./custom-tooltip"

interface WinRateChartProps {
  stats: {
    totalTrades: number
    winRate: number
  }
}

export function WinRateChart({ stats }: WinRateChartProps) {
  const wins = Math.round((stats.winRate / 100) * stats.totalTrades)
  const losses = stats.totalTrades - wins

  const data = [
    { name: "Wins", value: wins, color: "#10b981" }, // emerald-500 green
    { name: "Losses", value: losses, color: "#ef4444" }, // red-500
  ]

  const renderLabel = (entry: any) => {
    return `${entry.name}: ${entry.value}`
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Win/Loss Distribution</CardTitle>
        <CardDescription>Breakdown of winning vs losing trades</CardDescription>
      </CardHeader>
      <CardContent>
        {stats.totalTrades > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={renderLabel}
                labelLine={{ stroke: "hsl(var(--foreground))", strokeWidth: 1 }}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{
                  color: "hsl(var(--foreground))",
                  fontSize: "14px",
                }}
                iconType="circle"
              />
            </PieChart>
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
