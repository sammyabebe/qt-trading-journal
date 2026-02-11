"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface Trade {
  id: string
  symbol: string
  entry_date: string
  pnl: number | null
  status: string
  side: string
  quantity: number
  entry_price: number
  exit_price: number | null
  setup: string | null
  notes: string | null
  trading_accounts?: {
    name: string
    account_type: string
  }
}

export function CalendarView({ trades }: { trades: Trade[] }) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`

  const calendar = useMemo(() => {
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    const firstDay = new Date(currentYear, currentMonth, 1).getDay()
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()

    const days = []
    for (let i = 0; i < firstDay; i++) {
      days.push(null)
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
      const dayTrades = trades.filter((t) => t.status === "closed" && t.entry_date.startsWith(dateStr))
      const dayPnL = dayTrades.reduce((sum, t) => sum + (t.pnl || 0), 0)

      days.push({
        day,
        date: dateStr,
        pnl: dayPnL,
        trades: dayTrades,
        hasTrades: dayTrades.length > 0,
        tradeCount: dayTrades.length,
        isToday: dateStr === todayStr,
      })
    }

    return days
  }, [trades, todayStr])

  const selectedDayData = useMemo(() => {
    if (!selectedDate) return null
    return calendar.find((d) => d && d.date === selectedDate)
  }, [selectedDate, calendar])

  const monthName = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })

  return (
    <Card className="overflow-hidden w-full">
      <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10 border-b py-3 sm:py-4">
        <CardTitle className="text-base sm:text-lg">Trading Calendar</CardTitle>
        <CardDescription className="text-xs sm:text-sm">{monthName}</CardDescription>
      </CardHeader>
      <CardContent className="p-2 sm:p-6">
        <div className="grid grid-cols-7 gap-[2px] sm:gap-2 mb-2 sm:mb-6 w-full">
          {["S", "M", "T", "W", "T", "F", "S"].map((day, idx) => (
            <div key={idx} className="p-1 sm:p-2 text-center text-[10px] sm:text-xs font-bold text-muted-foreground">
              {day}
            </div>
          ))}
          {calendar.map((day, i) => (
            <button
              key={i}
              onClick={() => {
                if (day && day.hasTrades) {
                  setSelectedDate(selectedDate === day.date ? null : day.date)
                }
              }}
              disabled={!day || !day.hasTrades}
              className={`relative aspect-square rounded sm:rounded-xl border sm:border-2 transition-colors min-w-0 ${
                day
                  ? day.isToday
                    ? day.hasTrades
                      ? selectedDate === day.date
                        ? "border-primary bg-primary/20 ring-2 ring-primary ring-offset-1 ring-offset-background"
                        : day.pnl >= 0
                          ? "border-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20 cursor-pointer ring-2 ring-primary ring-offset-1 ring-offset-background"
                          : "border-red-500 bg-red-500/10 hover:bg-red-500/20 cursor-pointer ring-2 ring-primary ring-offset-1 ring-offset-background"
                      : "border-primary bg-primary/10 ring-2 ring-primary ring-offset-1 ring-offset-background cursor-default"
                    : day.hasTrades
                      ? selectedDate === day.date
                        ? "border-primary bg-primary/20"
                        : day.pnl >= 0
                          ? "border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 cursor-pointer"
                          : "border-red-500/40 bg-red-500/10 hover:bg-red-500/20 cursor-pointer"
                      : "border-border/20 bg-muted/10 cursor-default"
                  : "border-transparent"
              }`}
            >
              {day && (
                <div className="flex h-full flex-col items-center justify-center p-0.5">
                  <span
                    className={`text-xs sm:text-base font-bold ${day.isToday && !day.hasTrades ? "text-primary" : day.hasTrades ? (day.pnl >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400") : "text-muted-foreground"}`}
                  >
                    {day.day}
                  </span>
                  {day.hasTrades && (
                    <span
                      className={`text-[8px] sm:text-[10px] font-bold px-0.5 sm:px-1 rounded mt-0.5 ${day.pnl >= 0 ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-red-500/20 text-red-600 dark:text-red-400"}`}
                    >
                      {day.pnl >= 0 ? "+" : ""}${Math.abs(day.pnl).toFixed(0)}
                    </span>
                  )}
                </div>
              )}
            </button>
          ))}
        </div>

        {selectedDayData && selectedDayData.trades.length > 0 && (
          <div className="mt-3 sm:mt-6 space-y-3 sm:space-y-4 animate-in fade-in-50 duration-300">
            <Separator />
            <div>
              <h4 className="mb-2 sm:mb-4 text-xs sm:text-base font-bold flex items-center gap-2">
                <div className="h-1 w-6 sm:w-12 bg-primary rounded-full" />
                <span>
                  {new Date(selectedDate!).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </h4>

              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-xs sm:text-sm min-w-[500px]">
                  <thead className="bg-muted/50 border-b border-border">
                    <tr>
                      <th className="px-2 sm:px-4 py-2 text-left font-semibold text-muted-foreground">DATE</th>
                      <th className="px-2 sm:px-4 py-2 text-left font-semibold text-muted-foreground">SYMBOL</th>
                      <th className="px-2 sm:px-4 py-2 text-left font-semibold text-muted-foreground">DIRECTION</th>
                      <th className="px-2 sm:px-4 py-2 text-left font-semibold text-muted-foreground">ACCOUNT</th>
                      <th className="px-2 sm:px-4 py-2 text-right font-semibold">LOT SIZE</th>
                      <th className="px-2 sm:px-4 py-2 text-right font-semibold">ENTRY</th>
                      <th className="px-2 sm:px-4 py-2 text-right font-semibold">EXIT</th>
                      <th className="px-2 sm:px-4 py-2 text-right font-semibold text-muted-foreground">P/L</th>
                      <th className="px-2 sm:px-4 py-2 text-center font-semibold text-muted-foreground">RESULT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedDayData.trades.map((trade, idx) => {
                      const isWin = trade.pnl && trade.pnl >= 0
                      return (
                        <tr
                          key={trade.id}
                          className={`border-b border-border/50 transition-colors hover:bg-muted/30 ${
                            idx === selectedDayData.trades.length - 1 ? "border-b-0" : ""
                          }`}
                        >
                          <td className="px-2 sm:px-4 py-2 text-muted-foreground whitespace-nowrap">
                            {new Date(trade.entry_date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </td>
                          <td className="px-2 sm:px-4 py-2 font-bold">{trade.symbol}</td>
                          <td className="px-2 sm:px-4 py-2">
                            <Badge
                              variant={trade.side === "long" ? "default" : "secondary"}
                              className="capitalize text-[10px] sm:text-xs"
                            >
                              {trade.side === "long" ? "Buy" : "Sell"}
                            </Badge>
                          </td>
                          <td className="px-2 sm:px-4 py-2 text-muted-foreground">
                            {trade.trading_accounts?.name || "-"}
                          </td>
                          <td className="px-2 sm:px-4 py-2 text-right font-semibold">{trade.quantity.toFixed(2)}</td>
                          <td className="px-2 sm:px-4 py-2 text-right font-semibold">
                            {trade.entry_price.toFixed(2)}
                          </td>
                          <td className="px-2 sm:px-4 py-2 text-right font-semibold">
                            {trade.exit_price ? trade.exit_price.toFixed(2) : "-"}
                          </td>
                          <td
                            className={`px-2 sm:px-4 py-2 text-right font-bold whitespace-nowrap ${isWin ? "text-emerald-500" : "text-red-500"}`}
                          >
                            {trade.pnl && trade.pnl >= 0 ? "+" : ""}${trade.pnl?.toFixed(2) || "0.00"}
                          </td>
                          <td className="px-2 sm:px-4 py-2 text-center">
                            <Badge
                              variant={isWin ? "default" : "destructive"}
                              className={`text-[10px] sm:text-xs ${isWin ? "bg-emerald-500 hover:bg-emerald-600" : ""}`}
                            >
                              {isWin ? "Win" : "Loss"}
                            </Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border-2 border-primary/20 px-3 py-2 sm:py-3">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-[10px] sm:text-xs font-bold text-primary">
                      {selectedDayData.trades.length}
                    </span>
                  </div>
                  <div>
                    <div className="text-[10px] sm:text-xs text-muted-foreground font-medium">Total Trades</div>
                    <div className="text-xs sm:text-sm font-bold">Day Performance</div>
                  </div>
                </div>
                <div className="text-left sm:text-right w-full sm:w-auto">
                  <div
                    className={`text-lg sm:text-2xl font-bold ${selectedDayData.pnl >= 0 ? "text-emerald-500" : "text-red-500"}`}
                  >
                    {selectedDayData.pnl >= 0 ? "+" : ""}${selectedDayData.pnl.toFixed(2)}
                  </div>
                  <div
                    className={`text-[10px] sm:text-xs font-semibold ${selectedDayData.pnl >= 0 ? "text-emerald-500/70" : "text-red-500/70"}`}
                  >
                    {selectedDayData.pnl >= 0 ? "Winning Day" : "Losing Day"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-3 sm:mt-6 flex items-center justify-center gap-3 sm:gap-6 text-xs border-t pt-2 sm:pt-4">
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="h-3 w-3 rounded border-2 border-emerald-500/40 bg-emerald-500/20" />
            <span className="text-muted-foreground font-medium text-[10px] sm:text-xs">Profit Days</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="h-3 w-3 rounded border-2 border-red-500/40 bg-red-500/20" />
            <span className="text-muted-foreground font-medium text-[10px] sm:text-xs">Loss Days</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="h-3 w-3 rounded ring-2 ring-primary ring-offset-1 ring-offset-background border border-primary bg-primary/10" />
            <span className="text-muted-foreground font-medium text-[10px] sm:text-xs">Today</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
