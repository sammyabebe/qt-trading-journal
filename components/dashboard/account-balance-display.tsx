"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useMemo } from "react"
import { TrendingUp, TrendingDown } from "lucide-react"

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
}

export function AccountBalanceDisplay({
  accounts,
  trades,
  selectedAccountId,
  onAccountChange,
}: {
  accounts: Account[]
  trades: Trade[]
  selectedAccountId: string
  onAccountChange: (id: string) => void
}) {
  const selectedAccount = accounts.find((a) => a.id === selectedAccountId)

  const accountStats = useMemo(() => {
    if (!selectedAccount) return null

    const accountTrades = trades.filter((t) => t.account_id === selectedAccountId && t.status === "closed")
    const totalPnL = accountTrades.reduce((sum, t) => sum + (t.pnl || 0), 0)
    const currentBalance = (selectedAccount.initial_balance || 0) + totalPnL
    const wins = accountTrades.filter((t) => (t.pnl || 0) > 0).length
    const losses = accountTrades.filter((t) => (t.pnl || 0) < 0).length

    return {
      currentBalance,
      totalPnL,
      wins,
      losses,
      winRate: accountTrades.length > 0 ? ((wins / accountTrades.length) * 100).toFixed(1) : "0",
    }
  }, [selectedAccountId, trades, selectedAccount])

  if (accounts.length === 0) {
    return null
  }

  return (
    <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Trading Account</span>
          <Select value={selectedAccountId} onValueChange={onAccountChange}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select account" />
            </SelectTrigger>
            <SelectContent>
              {accounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-4">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium">Current Balance</p>
            <p className="text-2xl font-bold">
              ${(accountStats?.currentBalance || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium">Total P&L</p>
            <div className="flex items-center gap-2">
              <p
                className={`text-2xl font-bold ${(accountStats?.totalPnL || 0) >= 0 ? "text-emerald-500" : "text-red-500"}`}
              >
                {(accountStats?.totalPnL || 0) >= 0 ? "+" : ""}$
                {Math.abs(accountStats?.totalPnL || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}
              </p>
              {(accountStats?.totalPnL || 0) >= 0 ? (
                <TrendingUp className="h-5 w-5 text-emerald-500" />
              ) : (
                <TrendingDown className="h-5 w-5 text-red-500" />
              )}
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium">Wins / Losses</p>
            <div className="flex gap-2">
              <Badge variant="default" className="bg-emerald-500/20 text-emerald-600 hover:bg-emerald-500/30">
                W: {accountStats?.wins}
              </Badge>
              <Badge variant="destructive" className="bg-red-500/20 text-red-600 hover:bg-red-500/30">
                L: {accountStats?.losses}
              </Badge>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground font-medium">Win Rate</p>
            <p className="text-2xl font-bold">{accountStats?.winRate}%</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
