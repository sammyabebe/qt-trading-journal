"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Upload, X } from "lucide-react"

interface TradeFormProps {
  trade?: {
    id: string
    symbol: string
    side: string
    quantity: number
    entry_price: number
    exit_price: number | null
    entry_date: string
    exit_date: string | null
    setup: string | null
    notes: string | null
    emotional_state: string | null
    status: string
    pnl: number | null
    session?: string | null
    timeframe?: string | null
    news_impact?: string | null
    risk?: number | null
    risk_reward?: number | null
    account_id?: string
  }
}

export function TradeForm({ trade }: TradeFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [useManualPnL, setUseManualPnL] = useState(!!trade?.pnl)
  const [manualPnL, setManualPnL] = useState(trade?.pnl || 0)
  const [screenshots, setScreenshots] = useState<File[]>([])
  const [previewUrls, setPreviewUrls] = useState<string[]>([])
  const [accounts, setAccounts] = useState<any[]>([])

  useEffect(() => {
    const fetchAccounts = async () => {
      const supabase = createClient()
      const { data } = await supabase.from("trading_accounts").select("*").order("name")
      setAccounts(data || [])
    }
    fetchAccounts()
  }, [])

  const getDayOfWeek = (date: string) => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    return days[new Date(date).getDay()]
  }

  const [formData, setFormData] = useState({
    symbol: trade?.symbol || "",
    side: trade?.side || "long",
    quantity: trade?.quantity || 0,
    entry_price: trade?.entry_price || 0,
    exit_price: trade?.exit_price || null,
    entry_date: trade?.entry_date?.split("T")[0] || new Date().toISOString().split("T")[0],
    exit_date: trade?.exit_date?.split("T")[0] || "",
    setup: trade?.setup || "",
    notes: trade?.notes || "",
    emotional_state: trade?.emotional_state || "",
    status: trade?.status || "open",
    session: trade?.session || "",
    timeframe: trade?.timeframe || "",
    news_impact: trade?.news_impact || "",
    risk: trade?.risk || 0,
    risk_reward: trade?.risk_reward || 0,
    account_id: trade?.account_id || null,
    day: trade ? getDayOfWeek(trade.entry_date) : "",
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setScreenshots((prev) => [...prev, ...files])

    // Create preview URLs
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrls((prev) => [...prev, reader.result as string])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeScreenshot = (index: number) => {
    setScreenshots((prev) => prev.filter((_, i) => i !== index))
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setError("Not authenticated")
      setIsLoading(false)
      return
    }

    let pnl = null
    let pnl_percentage = null

    if (useManualPnL) {
      pnl = Number(manualPnL)
      pnl_percentage = (pnl / (Number(formData.entry_price) * Number(formData.quantity))) * 100
    } else if (formData.status === "closed" && formData.exit_price) {
      const exitPrice = Number(formData.exit_price)
      const entryPrice = Number(formData.entry_price)
      const quantity = Number(formData.quantity)

      // Calculate P&L without fees since fees field is removed
      if (formData.side === "long") {
        pnl = (exitPrice - entryPrice) * quantity
      } else {
        pnl = (entryPrice - exitPrice) * quantity
      }

      pnl_percentage = (pnl / (entryPrice * quantity)) * 100
    }

    const tradeData = {
      user_id: user.id,
      symbol: formData.symbol.toUpperCase(),
      side: formData.side,
      quantity: Number(formData.quantity),
      entry_price: Number(formData.entry_price),
      exit_price: formData.exit_price ? Number(formData.exit_price) : null,
      entry_date: new Date(formData.entry_date).toISOString(),
      exit_date: formData.exit_date ? new Date(formData.exit_date).toISOString() : null,
      setup: formData.setup || null,
      notes: formData.notes || null,
      emotional_state: formData.emotional_state || null,
      status: formData.status,
      pnl,
      pnl_percentage,
      session: formData.session || null,
      timeframe: formData.timeframe || null,
      news_impact: formData.news_impact || null,
      risk: formData.risk ? Number(formData.risk) : null,
      risk_reward: formData.risk_reward ? Number(formData.risk_reward) : null,
      day_of_week: formData.day || getDayOfWeek(formData.entry_date),
      account_id: formData.account_id || null,
    }

    try {
      let tradeId = trade?.id

      if (trade) {
        const { error } = await supabase.from("trades").update(tradeData).eq("id", trade.id)
        if (error) throw error
      } else {
        const { data: newTrade, error } = await supabase.from("trades").insert([tradeData]).select().single()
        if (error) throw error
        tradeId = newTrade.id
      }

      // Upload screenshots only if tradeId exists and there are files
      if (screenshots.length > 0 && tradeId) {
        const uploadPromises = screenshots.map(async (file) => {
          const formData = new FormData()
          formData.append("file", file)
          formData.append("tradeId", tradeId!)

          const response = await fetch("/api/upload-screenshot", {
            method: "POST",
            body: formData,
          })

          if (!response.ok) {
            const errorData = await response.json()
            console.error("[v0] Screenshot upload error:", errorData)
            throw new Error(errorData.error || "Failed to upload screenshot")
          }

          return response.json()
        })

        await Promise.all(uploadPromises)
      }

      router.push("/dashboard/trades")
      router.refresh()
    } catch (err) {
      console.error("[v0] Trade save error:", err)
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {accounts.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="account">Trading Account</Label>
                <Select
                  value={formData.account_id}
                  onValueChange={(value) => setFormData({ ...formData, account_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select account" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.name} ({account.account_type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="symbol">Symbol</Label>
              <Input
                id="symbol"
                placeholder="AAPL, NQ, ES, etc."
                value={formData.symbol}
                onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="side">Side</Label>
              <Select value={formData.side} onValueChange={(value) => setFormData({ ...formData, side: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="long">Long</SelectItem>
                  <SelectItem value="short">Short</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="session">Session</Label>
              <Select value={formData.session} onValueChange={(value) => setFormData({ ...formData, session: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select session" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Asian">Asian</SelectItem>
                  <SelectItem value="London">London</SelectItem>
                  <SelectItem value="New York">New York</SelectItem>
                  <SelectItem value="Overlap">Overlap</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timeframe">Timeframe</Label>
              <Select
                value={formData.timeframe}
                onValueChange={(value) => setFormData({ ...formData, timeframe: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select timeframe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1m">1 Minute</SelectItem>
                  <SelectItem value="5m">5 Minutes</SelectItem>
                  <SelectItem value="15m">15 Minutes</SelectItem>
                  <SelectItem value="30m">30 Minutes</SelectItem>
                  <SelectItem value="1h">1 Hour</SelectItem>
                  <SelectItem value="4h">4 Hours</SelectItem>
                  <SelectItem value="1d">Daily</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                step="0.01"
                placeholder="100"
                value={formData.quantity || ""}
                onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="entry_price">Entry Price</Label>
              <Input
                id="entry_price"
                type="number"
                step="0.01"
                placeholder="150.00"
                value={formData.entry_price || ""}
                onChange={(e) => setFormData({ ...formData, entry_price: Number(e.target.value) })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="exit_price">Exit Price</Label>
              <Input
                id="exit_price"
                type="number"
                step="0.01"
                placeholder="155.00"
                value={formData.exit_price || ""}
                onChange={(e) =>
                  setFormData({ ...formData, exit_price: e.target.value ? Number(e.target.value) : null })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="risk">Risk ($)</Label>
              <Input
                id="risk"
                type="number"
                step="0.01"
                placeholder="100.00"
                value={formData.risk || ""}
                onChange={(e) => setFormData({ ...formData, risk: Number(e.target.value) })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="risk_reward">R:R (Risk to Reward)</Label>
              <Input
                id="risk_reward"
                type="number"
                step="0.1"
                placeholder="2.0"
                value={formData.risk_reward || ""}
                onChange={(e) => setFormData({ ...formData, risk_reward: Number(e.target.value) })}
              />
              <p className="text-xs text-muted-foreground">e.g., 2.0 means 1:2 risk to reward</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="entry_date">Entry Date</Label>
              <Input
                id="entry_date"
                type="date"
                value={formData.entry_date}
                onChange={(e) => setFormData({ ...formData, entry_date: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="exit_date">Exit Date</Label>
              <Input
                id="exit_date"
                type="date"
                value={formData.exit_date}
                onChange={(e) => setFormData({ ...formData, exit_date: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="setup">Setup</Label>
              <Input
                id="setup"
                placeholder="Breakout, Momentum, FVG, etc."
                value={formData.setup}
                onChange={(e) => setFormData({ ...formData, setup: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="news_impact">News Impact</Label>
              <Select
                value={formData.news_impact}
                onValueChange={(value) => setFormData({ ...formData, news_impact: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select impact level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="None">None</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="emotional_state">Emotional State</Label>
              <Input
                id="emotional_state"
                placeholder="Confident, Nervous, Calm, etc."
                value={formData.emotional_state}
                onChange={(e) => setFormData({ ...formData, emotional_state: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="day">Day of Week</Label>
              <Select value={formData.day} onValueChange={(value) => setFormData({ ...formData, day: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Auto-detect from entry date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Monday">Monday</SelectItem>
                  <SelectItem value="Tuesday">Tuesday</SelectItem>
                  <SelectItem value="Wednesday">Wednesday</SelectItem>
                  <SelectItem value="Thursday">Thursday</SelectItem>
                  <SelectItem value="Friday">Friday</SelectItem>
                  <SelectItem value="Saturday">Saturday</SelectItem>
                  <SelectItem value="Sunday">Sunday</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Leave blank to auto-detect from entry date</p>
            </div>
          </div>

          <div className="space-y-4 rounded-lg border border-border p-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="manual-pnl"
                checked={useManualPnL}
                onCheckedChange={(checked) => setUseManualPnL(!!checked)}
              />
              <Label htmlFor="manual-pnl" className="cursor-pointer">
                Enter P&L manually (ignore automatic calculation)
              </Label>
            </div>
            {useManualPnL && (
              <div className="space-y-2">
                <Label htmlFor="manual_pnl">Manual P&L</Label>
                <Input
                  id="manual_pnl"
                  type="number"
                  step="0.01"
                  placeholder="500.00"
                  value={manualPnL}
                  onChange={(e) => setManualPnL(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">
                  Use this if you want to manually enter the P&L instead of calculating it automatically
                </p>
              </div>
            )}
          </div>

          <div className="space-y-4 rounded-lg border border-border p-4">
            <Label>Trade Screenshots</Label>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById("screenshot-upload")?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Screenshots
                </Button>
                <Input
                  id="screenshot-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>
              {previewUrls.length > 0 && (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                  {previewUrls.map((url, index) => (
                    <div
                      key={index}
                      className="group relative aspect-video overflow-hidden rounded-lg border border-border"
                    >
                      <img
                        src={url || "/placeholder.svg"}
                        alt={`Screenshot ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute right-2 top-2 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={() => removeScreenshot(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Add any notes about this trade..."
              rows={4}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

          <div className="flex gap-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : trade ? "Update Trade" : "Create Trade"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
