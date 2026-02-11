"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface Trade {
  pnl: number
  setup: string | null
}

export function SetupPerformanceTable({ trades }: { trades: Trade[] }) {
  // Group by setup
  const setupData = trades.reduce(
    (acc, trade) => {
      const setup = trade.setup || "No Setup"

      if (!acc[setup]) {
        acc[setup] = {
          setup,
          totalPnL: 0,
          wins: 0,
          losses: 0,
          trades: 0,
        }
      }

      acc[setup].totalPnL += trade.pnl || 0
      acc[setup].trades += 1

      if (trade.pnl > 0) acc[setup].wins += 1
      if (trade.pnl < 0) acc[setup].losses += 1

      return acc
    },
    {} as Record<string, { setup: string; totalPnL: number; wins: number; losses: number; trades: number }>,
  )

  const data = Object.values(setupData).sort((a, b) => b.totalPnL - a.totalPnL)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Setup Performance</CardTitle>
        <CardDescription>Analyze which setups work best for you</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Setup</TableHead>
                <TableHead className="text-right">Trades</TableHead>
                <TableHead className="text-right">Win Rate</TableHead>
                <TableHead className="text-right">Total P&L</TableHead>
                <TableHead className="text-right">Avg P&L</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((setup) => {
                const winRate = setup.trades > 0 ? (setup.wins / setup.trades) * 100 : 0
                const avgPnL = setup.trades > 0 ? setup.totalPnL / setup.trades : 0

                return (
                  <TableRow key={setup.setup}>
                    <TableCell className="font-medium">{setup.setup}</TableCell>
                    <TableCell className="text-right">{setup.trades}</TableCell>
                    <TableCell className="text-right">
                      <span className={winRate >= 50 ? "text-green-500" : "text-red-500"}>{winRate.toFixed(1)}%</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={setup.totalPnL >= 0 ? "text-green-500 font-semibold" : "text-red-500 font-semibold"}
                      >
                        ${setup.totalPnL.toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={avgPnL >= 0 ? "text-green-500" : "text-red-500"}>${avgPnL.toFixed(2)}</span>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        ) : (
          <div className="flex h-[200px] items-center justify-center text-muted-foreground">
            No setup data available
          </div>
        )}
      </CardContent>
    </Card>
  )
}
