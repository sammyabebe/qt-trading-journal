"use client"

import { useState, useMemo } from "react"
import { AccountBalanceDisplay } from "@/components/dashboard/account-balance-display"
import { TodayPerformance } from "@/components/dashboard/today-performance"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { EquityCurveChart } from "@/components/dashboard/equity-curve-chart"
import { WinRateChart } from "@/components/dashboard/win-rate-chart"
import { RecentTrades } from "@/components/dashboard/recent-trades"
import { CalendarView } from "@/components/dashboard/calendar-view"

interface Account {
  id: string
  name: string
  initial_balance: number | null
}

interface Trade {
  id: string
  account_id: string
  pnl: number | null
  status: string
  entry_date: string
}

export function DashboardClient({ accounts, trades }: { accounts: Account[]; trades: Trade[] }) {
  const [selectedAccountId, setSelectedAccountId] = useState<string>(accounts[0]?.id || "")

  const filteredTrades = useMemo(() => {
    if (!selectedAccountId) return trades
    return trades.filter((t) => t.account_id === selectedAccountId)
  }, [selectedAccountId, trades])

  const closedTrades = filteredTrades.filter((t) => t.status === "closed") || []

  // Calculate stats for selected account only
  const totalPnL = closedTrades.reduce((sum, t) => sum + (t.pnl || 0), 0)
  const winningTrades = closedTrades.filter((t) => (t.pnl || 0) > 0).length
  const losingTrades = closedTrades.filter((t) => (t.pnl || 0) < 0).length
  const winRate = closedTrades.length > 0 ? (winningTrades / closedTrades.length) * 100 : 0
  const avgWin =
    winningTrades > 0
      ? closedTrades.filter((t) => (t.pnl || 0) > 0).reduce((sum, t) => sum + (t.pnl || 0), 0) / winningTrades
      : 0
  const avgLoss =
    losingTrades > 0
      ? Math.abs(closedTrades.filter((t) => (t.pnl || 0) < 0).reduce((sum, t) => sum + (t.pnl || 0), 0) / losingTrades)
      : 0
  const profitFactor = avgLoss > 0 ? avgWin / avgLoss : 0

  const stats = {
    totalPnL,
    winRate,
    totalTrades: closedTrades.length,
    profitFactor,
    avgWin,
    avgLoss,
  }

  return (
    <>
      <AccountBalanceDisplay
        accounts={accounts || []}
        trades={trades || []}
        selectedAccountId={selectedAccountId}
        onAccountChange={setSelectedAccountId}
      />

      <TodayPerformance trades={filteredTrades || []} />

      <StatsCards stats={stats} />

      <div className="grid gap-6 lg:grid-cols-2">
        <EquityCurveChart trades={closedTrades} />
        <WinRateChart stats={stats} />
      </div>

      <div className="grid gap-6">
        <RecentTrades trades={filteredTrades?.slice(0, 5) || []} />
        <CalendarView trades={filteredTrades || []} />
      </div>
    </>
  )
}
