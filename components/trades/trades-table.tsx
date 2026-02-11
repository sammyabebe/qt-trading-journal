"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Eye, Pencil, Trash2 } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { BulkCloseTrades } from "./bulk-close-trades"

interface Trade {
  id: string
  symbol: string
  side: string
  quantity: number
  entry_price: number
  exit_price: number | null
  entry_date: string
  exit_date: string | null
  pnl: number | null
  status: string
  setup: string | null
  session: string | null
  timeframe: string | null
  day_of_week: string | null
  risk: number | null
  risk_reward: number | null
  trading_accounts?: {
    name: string
    account_type: string
  }
}

export function TradesTable({ trades }: { trades: Trade[] }) {
  const router = useRouter()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const isNewTrade = (entryDate: string) => {
    const entryTime = new Date(entryDate).getTime()
    const currentTime = new Date().getTime()
    const twoHoursInMs = 2 * 60 * 60 * 1000
    return currentTime - entryTime < twoHoursInMs
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this trade?")) return

    setDeletingId(id)
    const supabase = createClient()
    const { error } = await supabase.from("trades").delete().eq("id", id)

    if (error) {
      alert("Error deleting trade")
    } else {
      router.refresh()
    }
    setDeletingId(null)
  }

  const formatCurrency = (value: number | null) => {
    if (value === null) return "-"
    return `$${value.toFixed(2)}`
  }

  const formatPnL = (value: number | null) => {
    if (value === null) return "-"
    const sign = value >= 0 ? "+" : ""
    return `${sign}$${value.toFixed(2)}`
  }

  if (trades.length === 0) {
    return (
      <Card>
        <CardContent className="flex h-[400px] items-center justify-center">
          <div className="text-center">
            <p className="text-lg font-medium">No trades yet</p>
            <p className="text-sm text-muted-foreground">Start by adding your first trade</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <BulkCloseTrades trades={trades} />
      <Card>
        <CardContent className="p-0">
          <div className={`overflow-x-auto ${trades.length > 10 ? "max-h-[600px] overflow-y-auto" : ""}`}>
            <table className="w-full min-w-[1400px] table-fixed">
              <thead className="border-b border-border/50 bg-muted/30">
                <tr>
                  <th className="w-[100px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Date
                  </th>
                  <th className="w-[120px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Account
                  </th>
                  <th className="w-[90px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Symbol
                  </th>
                  <th className="w-[90px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Direction
                  </th>
                  <th className="w-[80px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Lot Size
                  </th>
                  <th className="w-[90px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Day
                  </th>
                  <th className="w-[90px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Session
                  </th>
                  <th className="w-[90px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Timeframe
                  </th>
                  <th className="w-[80px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Entry
                  </th>
                  <th className="w-[80px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Exit
                  </th>
                  <th className="w-[70px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    R:R
                  </th>
                  <th className="w-[90px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    P&L
                  </th>
                  <th className="w-[80px] px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Result
                  </th>
                  <th className="w-[100px] px-3 py-2 text-right text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {trades.map((trade) => {
                  const isProfitable = trade.pnl !== null && trade.pnl >= 0
                  const pnlColor = isProfitable ? "text-emerald-500" : "text-red-500"
                  return (
                    <tr key={trade.id} className="hover:bg-muted/20 transition-colors">
                      <td className="whitespace-nowrap px-3 py-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          {isNewTrade(trade.entry_date) && (
                            <Badge variant="secondary" className="h-4 px-1 text-[9px] font-semibold">
                              new
                            </Badge>
                          )}
                          <span>
                            {new Date(trade.entry_date).toLocaleDateString("en-US", {
                              month: "2-digit",
                              day: "2-digit",
                              year: "2-digit",
                            })}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs">
                        {trade.trading_accounts ? (
                          <span className="text-muted-foreground">{trade.trading_accounts.name}</span>
                        ) : (
                          <span className="text-muted-foreground/50">-</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs font-semibold">{trade.symbol}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs">
                        <Badge
                          variant={trade.side === "long" ? "default" : "secondary"}
                          className="h-5 px-1.5 text-[10px] capitalize"
                        >
                          {trade.side === "long" ? "Buy" : "Sell"}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs">{trade.quantity}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs text-muted-foreground">
                        {trade.day_of_week || "-"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs">
                        {trade.session ? (
                          <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
                            {trade.session}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground/50">-</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs text-muted-foreground">
                        {trade.timeframe || "-"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs">{formatCurrency(trade.entry_price)}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs">{formatCurrency(trade.exit_price)}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs text-muted-foreground">
                        {trade.risk_reward ? `1:${trade.risk_reward.toFixed(1)}` : "-"}
                      </td>
                      <td className={`whitespace-nowrap px-3 py-2 text-xs font-semibold ${pnlColor}`}>
                        {formatPnL(trade.pnl)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs">
                        {trade.pnl !== null && (
                          <span className={`font-medium ${pnlColor}`}>{isProfitable ? "Win" : "Loss"}</span>
                        )}
                        {trade.pnl === null && <span className="text-muted-foreground">Open</span>}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right text-xs">
                        <div className="flex justify-end gap-1">
                          <Button asChild variant="ghost" size="icon" className="h-7 w-7">
                            <Link href={`/dashboard/trades/${trade.id}`}>
                              <Eye className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                          <Button asChild variant="ghost" size="icon" className="h-7 w-7">
                            <Link href={`/dashboard/trades/${trade.id}/edit`}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => handleDelete(trade.id)}
                            disabled={deletingId === trade.id}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
