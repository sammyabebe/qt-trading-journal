"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { X } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"

export function TradeFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [dateFrom, setDateFrom] = useState(searchParams.get("dateFrom") || "")
  const [dateTo, setDateTo] = useState(searchParams.get("dateTo") || "")
  const [symbol, setSymbol] = useState(searchParams.get("symbol") || "")
  const [side, setSide] = useState(searchParams.get("side") || "all")
  const [result, setResult] = useState(searchParams.get("result") || "all")

  const hasActiveFilters = dateFrom || dateTo || symbol || (side && side !== "all") || (result && result !== "all")

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString())

    if (dateFrom) params.set("dateFrom", dateFrom)
    else params.delete("dateFrom")

    if (dateTo) params.set("dateTo", dateTo)
    else params.delete("dateTo")

    if (symbol) params.set("symbol", symbol.toUpperCase())
    else params.delete("symbol")

    if (side && side !== "all") params.set("side", side)
    else params.delete("side")

    if (result && result !== "all") params.set("result", result)
    else params.delete("result")

    if (!params.has("account") && searchParams.get("account")) {
      params.set("account", searchParams.get("account"))
    }

    router.push(`/dashboard/trades?${params.toString()}`)
  }

  const clearFilters = () => {
    setDateFrom("")
    setDateTo("")
    setSymbol("")
    setSide("all")
    setResult("all")

    const params = new URLSearchParams(searchParams.toString())
    params.delete("dateFrom")
    params.delete("dateTo")
    params.delete("symbol")
    params.delete("side")
    params.delete("result")

    if (!params.has("account") && searchParams.get("account")) {
      params.set("account", searchParams.get("account"))
    }

    router.push(`/dashboard/trades?${params.toString()}`)
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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

          <div className="flex gap-2">
            <Button onClick={applyFilters} size="sm" className="h-9">
              Apply Filters
            </Button>
            {hasActiveFilters && (
              <Button onClick={clearFilters} variant="outline" size="sm" className="h-9 bg-transparent">
                <X className="mr-2 h-4 w-4" />
                Clear Filters
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default TradeFilters
