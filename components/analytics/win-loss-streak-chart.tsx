"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Cell } from "recharts"
import { CustomTooltip } from "@/components/dashboard/custom-tooltip"

interface Trade {
  pnl: number
  entry_date: string
}

export function WinLossStreakChart({ trades }: { trades: Trade[] }) {
  const sortedTrades = [...trades].sort((a, b) => new Date(a.entry_date).getTime() - new Date(b.entry_date).getTime())

  let currentStreak = 0
  let streakType: "win" | "loss" | null = null
  const streaks: Array<{ index: number; streak: number; type: string }> = []

  sortedTrades.forEach((trade, index) => {
    const isWin = trade.pnl > 0
    const currentType = isWin ? "win" : "loss"

    if (streakType === currentType) {
      currentStreak += 1
    } else {
      if (streakType !== null) {
        streaks.push({
          index: streaks.length + 1,
          streak: streakType === "win" ? currentStreak : -currentStreak,
          type: streakType,
        })
      }
      currentStreak = 1
      streakType = currentType
    }
  })

  // Add the last streak
  if (streakType !== null) {
    streaks.push({
      index: streaks.length + 1,
      streak: streakType === "win" ? currentStreak : -currentStreak,
      type: streakType,
    })
  }

  const maxWinStreak = Math.max(...streaks.filter((s) => s.type === "win").map((s) => s.streak), 0)
  const maxLossStreak = Math.abs(Math.min(...streaks.filter((s) => s.type === "loss").map((s) => s.streak), 0))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Win/Loss Streaks</CardTitle>
        <CardDescription>
          Max win streak: {maxWinStreak} | Max loss streak: {maxLossStreak}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {streaks.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={streaks}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" opacity={0.3} />
              <XAxis
                dataKey="index"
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
                    formatter={(value: number, name: string, props: any) => {
                      const absValue = Math.abs(value)
                      const label = value > 0 ? "Win Streak" : "Loss Streak"
                      return `${absValue} ${label}`
                    }}
                  />
                }
              />
              <Bar dataKey="streak" radius={[8, 8, 8, 8]}>
                {streaks.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.type === "win" ? "#22c55e" : "#ef4444"} />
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
