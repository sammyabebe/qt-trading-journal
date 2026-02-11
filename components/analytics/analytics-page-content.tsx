"use client"

import { useState, useMemo } from "react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AdvancedStatsGrid } from "@/components/analytics/advanced-stats-grid"
import { MonthlyPerformanceChart } from "@/components/analytics/monthly-performance-chart"
import { DrawdownChart } from "@/components/analytics/drawdown-chart"
import { WinLossStreakChart } from "@/components/analytics/win-loss-streak-chart"
import { SetupPerformanceTable } from "@/components/analytics/setup-performance-table"
import { HourlyPerformanceChart } from "@/components/analytics/hourly-performance-chart"
import { TrendingUp } from "lucide-react"

export function AnalyticsPageContent({
  initialTrades,
  accounts,
  accountId,
}: {
  initialTrades: any[]
  accounts: any[]
  accountId?: string
}) {
  const [selectedAccount, setSelectedAccount] = useState(accountId || "all")

  const filteredTrades = useMemo(() => {
    if (selectedAccount === "all") {
      return initialTrades
    }
    return initialTrades.filter((t) => t.account_id === selectedAccount)
  }, [initialTrades, selectedAccount])

  const closedTrades = filteredTrades.filter((t) => t.status === "closed") || []

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-background p-8 border-2 border-primary/20">
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-primary/20 flex items-center justify-center">
                <TrendingUp className="h-7 w-7 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Advanced Analytics</h1>
                <p className="text-muted-foreground mt-1">Deep dive into your trading performance and patterns</p>
              </div>
            </div>
            {accounts && accounts.length > 0 && (
              <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="All Accounts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Accounts</SelectItem>
                  {accounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      {account.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-primary/10 to-transparent" />
        </div>

        <AdvancedStatsGrid trades={closedTrades} />

        <div className="grid gap-6 lg:grid-cols-2">
          <MonthlyPerformanceChart trades={closedTrades} />
          <DrawdownChart trades={closedTrades} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <WinLossStreakChart trades={closedTrades} />
          <HourlyPerformanceChart trades={closedTrades} />
        </div>

        <SetupPerformanceTable trades={closedTrades} />
      </div>
    </DashboardShell>
  )
}
