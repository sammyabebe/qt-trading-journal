"use client"

import { useState, useMemo } from "react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { BulkCloseTrades } from "@/components/trades/bulk-close-trades"
import { TradesViewToggle } from "@/components/trades/trades-view-toggle"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { X } from "lucide-react"

const TradesTable = dynamic(
  () => import("@/components/trades/trades-table").then((mod) => ({ default: mod.TradesTable })),
  {
    loading: () => <div className="h-96 animate-pulse bg-muted rounded-lg" />,
  },
)

export function TradesPageContent({
  initialTrades,
  accounts,
  accountId,
}: {
  initialTrades: any[]
  accounts: any[]
  accountId?: string
}) {
  const [view, setView] = useState<"table" | "grouped">("table")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [symbol, setSymbol] = useState("")
  const [side, setSide] = useState("all")
  const [result, setResult] = useState("all")
  const [selectedAccount, setSelectedAccount] = useState(accountId || "all")
  const [timeframe, setTimeframe] = useState("all")
  const [session, setSession] = useState("all")

  const filteredTrades = useMemo(() => {
    return initialTrades.filter((trade) => {
      if (selectedAccount !== "all" && trade.account_id !== selectedAccount) return false
      if (dateFrom && new Date(trade.entry_date) < new Date(dateFrom)) return false
      if (dateTo && new Date(trade.entry_date) > new Date(dateTo)) return false
      if (symbol && !trade.symbol.toUpperCase().includes(symbol.toUpperCase())) return false
      if (side !== "all" && trade.side !== side) return false
      if (timeframe !== "all" && trade.timeframe !== timeframe) return false
      if (session !== "all" && trade.session !== session) return false

      if (result !== "all") {
        if (result === "win" && (trade.pnl === null || trade.pnl < 0)) return false
        if (result === "loss" && (trade.pnl === null || trade.pnl >= 0)) return false
        if (result === "open" && trade.pnl !== null) return false
      }

      return true
    })
  }, [initialTrades, selectedAccount, dateFrom, dateTo, symbol, side, result, timeframe, session])

  const hasActiveFilters =
    dateFrom || dateTo || symbol || side !== "all" || result !== "all" || timeframe !== "all" || session !== "all"

  const clearFilters = () => {
    setDateFrom("")
    setDateTo("")
    setSymbol("")
    setSide("all")
    setResult("all")
    setTimeframe("all")
    setSession("all")
  }

  const uniqueTimeframes = useMemo(() => {
    const tf = new Set(initialTrades.filter((t) => t.timeframe).map((t) => t.timeframe))
    return Array.from(tf).sort()
  }, [initialTrades])

  const uniqueSessions = useMemo(() => {
    const s = new Set(initialTrades.filter((t) => t.session).map((t) => t.session))
    return Array.from(s).sort()
  }, [initialTrades])

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Trades</h1>
            <p className="text-muted-foreground">View and manage all your trades</p>
          </div>
          <div className="flex gap-2">
            <BulkCloseTrades trades={filteredTrades || []} />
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
            <Button asChild>
              <Link href="/dashboard/trades/new">
                <Plus className="mr-2 h-4 w-4" />
                New Trade
              </Link>
            </Button>
          </div>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-7">
                <div className="space-y-2">
                  <Label htmlFor="dateFrom" className="text-xs">
                    From Date
                  </Label>
                  <Input
                    id="dateFrom"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="h-9"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateTo" className="text-xs">
                    To Date
                  </Label>
                  <Input
                    id="dateTo"
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="h-9"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="symbol" className="text-xs">
                    Symbol
                  </Label>
                  <Input
                    id="symbol"
                    placeholder="BTCUSD, EURUSD..."
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value)}
                    className="h-9"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="side" className="text-xs">
                    Side
                  </Label>
                  <Select value={side} onValueChange={setSide}>
                    <SelectTrigger id="side" className="h-9">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="BUY">Buy</SelectItem>
                      <SelectItem value="SELL">Sell</SelectItem>
                      <SelectItem value="long">Long</SelectItem>
                      <SelectItem value="short">Short</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timeframe" className="text-xs">
                    Timeframe
                  </Label>
                  <Select value={timeframe} onValueChange={setTimeframe}>
                    <SelectTrigger id="timeframe" className="h-9">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      {uniqueTimeframes.map((tf) => (
                        <SelectItem key={tf} value={tf}>
                          {tf}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="session" className="text-xs">
                    Session
                  </Label>
                  <Select value={session} onValueChange={setSession}>
                    <SelectTrigger id="session" className="h-9">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      {uniqueSessions.map((sess) => (
                        <SelectItem key={sess} value={sess}>
                          {sess}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="result" className="text-xs">
                    Result
                  </Label>
                  <Select value={result} onValueChange={setResult}>
                    <SelectTrigger id="result" className="h-9">
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="win">Win</SelectItem>
                      <SelectItem value="loss">Loss</SelectItem>
                      <SelectItem value="open">Open</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {hasActiveFilters && (
                <div className="flex gap-2">
                  <Button onClick={clearFilters} variant="outline" size="sm" className="h-9 bg-transparent">
                    <X className="mr-2 h-4 w-4" />
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <TradesViewToggle trades={filteredTrades || []} />
      </div>
    </DashboardShell>
  )
}
