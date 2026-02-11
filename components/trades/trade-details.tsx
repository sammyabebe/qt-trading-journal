"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Pencil, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

interface TradeDetailsProps {
  trade: {
    id: string
    symbol: string
    side: string
    quantity: number
    entry_price: number
    exit_price: number | null
    entry_date: string
    exit_date: string | null
    pnl: number | null
    pnl_percentage: number | null
    fees: number
    status: string
    setup: string | null
    notes: string | null
    emotional_state: string | null
    session: string | null
    timeframe: string | null
    news_impact: string | null
    risk: number | null
    risk_reward: number | null
    day_of_week: string | null // Added day_of_week field
    account_id: string | null // Added account_id field
    trading_accounts?: { name: string; account_type: string } | null // Added account relation
  }
  screenshots: Array<{
    id: string
    url: string
  }>
}

export function TradeDetails({ trade, screenshots }: TradeDetailsProps) {
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this trade?")) return

    const supabase = createClient()
    const { error } = await supabase.from("trades").delete().eq("id", trade.id)

    if (error) {
      alert("Error deleting trade")
    } else {
      router.push("/dashboard/trades")
      router.refresh()
    }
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/trades">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{trade.symbol}</h1>
            <p className="text-muted-foreground">Trade details</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/dashboard/trades/${trade.id}/edit`}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Trade Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Symbol</p>
                <p className="text-lg font-medium">{trade.symbol}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Side</p>
                <Badge variant={trade.side === "long" ? "default" : "secondary"} className="mt-1 capitalize">
                  {trade.side}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Quantity</p>
                <p className="text-lg font-medium">{trade.quantity}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <Badge variant={trade.status === "open" ? "outline" : "secondary"} className="mt-1 capitalize">
                  {trade.status}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Price & P/L</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Entry Price</p>
                <p className="text-lg font-medium">{formatCurrency(trade.entry_price)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Exit Price</p>
                <p className="text-lg font-medium">{formatCurrency(trade.exit_price)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Fees</p>
                <p className="text-lg font-medium">{formatCurrency(trade.fees)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">P&L</p>
                {trade.pnl !== null ? (
                  <p className={`text-lg font-medium ${trade.pnl >= 0 ? "text-green-500" : "text-red-500"}`}>
                    {formatPnL(trade.pnl)}
                  </p>
                ) : (
                  <p className="text-lg font-medium text-muted-foreground">-</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Risk Management</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {trade.risk !== null && (
                <div>
                  <p className="text-sm text-muted-foreground">Risk Amount</p>
                  <p className="text-lg font-medium">{formatCurrency(trade.risk)}</p>
                </div>
              )}
              {trade.risk_reward !== null && (
                <div>
                  <p className="text-sm text-muted-foreground">Risk:Reward Ratio</p>
                  <p className="text-lg font-medium">1:{trade.risk_reward.toFixed(2)}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Trade Context</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {trade.day_of_week && (
                <div>
                  <p className="text-sm text-muted-foreground">Day of Week</p>
                  <p className="text-lg font-medium">{trade.day_of_week}</p>
                </div>
              )}
              {trade.session && (
                <div>
                  <p className="text-sm text-muted-foreground">Session</p>
                  <Badge className="mt-1">{trade.session}</Badge>
                </div>
              )}
              {trade.timeframe && (
                <div>
                  <p className="text-sm text-muted-foreground">Timeframe</p>
                  <p className="text-lg font-medium">{trade.timeframe}</p>
                </div>
              )}
              {trade.trading_accounts && (
                <div>
                  <p className="text-sm text-muted-foreground">Account</p>
                  <div className="mt-1">
                    <p className="text-lg font-medium">{trade.trading_accounts.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{trade.trading_accounts.account_type}</p>
                  </div>
                </div>
              )}
              {trade.news_impact && (
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">News Impact</p>
                  <p className="text-lg font-medium">{trade.news_impact}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Dates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Entry Date</p>
              <p className="text-lg font-medium">
                {new Date(trade.entry_date).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
            {trade.exit_date && (
              <div>
                <p className="text-sm text-muted-foreground">Exit Date</p>
                <p className="text-lg font-medium">
                  {new Date(trade.exit_date).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Setup & Psychology</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {trade.setup && (
              <div>
                <p className="text-sm text-muted-foreground">Setup</p>
                <p className="text-lg font-medium">{trade.setup}</p>
              </div>
            )}
            {trade.emotional_state && (
              <div>
                <p className="text-sm text-muted-foreground">Emotional State</p>
                <p className="text-lg font-medium">{trade.emotional_state}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {trade.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-muted-foreground">{trade.notes}</p>
          </CardContent>
        </Card>
      )}

      {screenshots && screenshots.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Trade Screenshots</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {screenshots.map((screenshot) => (
                <a
                  key={screenshot.id}
                  href={screenshot.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative aspect-video overflow-hidden rounded-lg border border-border transition-all hover:scale-105 hover:shadow-lg"
                >
                  <img
                    src={screenshot.url || "/placeholder.svg"}
                    alt="Trade screenshot"
                    className="h-full w-full object-cover transition-transform group-hover:scale-110"
                  />
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
