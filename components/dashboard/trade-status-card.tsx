"use client"

import React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Download, Share2 } from "lucide-react"
import { Spinner } from "@/components/ui/spinner"

interface Trade {
  id: string
  symbol: string
  side: string
  pnl: number | null
  entry_date: string
  status: string
  commission?: number
  account_balance?: number
}

export function TradeStatusCard({ trade, showHeaderButtons = false }: { trade: Trade; showHeaderButtons?: boolean }) {
  const [isDownloading, setIsDownloading] = useState(false)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)

  const drawCard = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = 400
    const height = 300
    canvas.width = width
    canvas.height = height

    // Background
    ctx.fillStyle = "#1a1a1a"
    ctx.fillRect(0, 0, width, height)

    // Top green bar
    ctx.fillStyle = "#10b981"
    ctx.fillRect(0, 0, width, 8)

    // Symbol
    ctx.font = "48px bold Arial"
    ctx.fillStyle = "#ffffff"
    ctx.fillText(trade.symbol, 24, 80)

    // Balance
    ctx.font = "32px bold Arial"
    ctx.fillStyle = "#10b981"
    ctx.fillText(`$${(trade.account_balance || 0).toFixed(2)}`, 24, 140)

    // P&L with arrow
    const pnlValue = trade.pnl || 0
    const pnlColor = pnlValue >= 0 ? "#10b981" : "#ef4444"
    const arrow = pnlValue >= 0 ? "▲" : "▼"

    ctx.font = "24px Arial"
    ctx.fillStyle = pnlColor
    ctx.fillText(arrow, 24, 180)

    // P&L percentage
    const pnlPercent = trade.account_balance ? (pnlValue / trade.account_balance) * 100 : 0
    ctx.font = "24px bold Arial"
    ctx.fillStyle = pnlColor
    ctx.fillText(`(${pnlPercent.toFixed(2)}%)`, 60, 180)

    // P&L amount
    ctx.font = "32px bold Arial"
    ctx.fillStyle = pnlColor
    ctx.fillText(pnlValue >= 0 ? `+${pnlValue.toFixed(2)}` : `${pnlValue.toFixed(2)}`, 200, 180)

    // Commission
    ctx.font = "18px Arial"
    ctx.fillStyle = "#ffffff"
    ctx.fillText(`Commission: $${(trade.commission || 0).toFixed(2)}`, 24, 250)
  }

  const downloadAsImage = async () => {
    setIsDownloading(true)
    try {
      drawCard()
      const canvas = canvasRef.current
      if (!canvas) return

      const link = document.createElement("a")
      link.href = canvas.toDataURL("image/png")
      link.download = `${trade.symbol}-trade-${new Date().toISOString().split("T")[0]}.png`
      link.click()
    } catch (error) {
      console.error("Error downloading image:", error)
    } finally {
      setIsDownloading(false)
    }
  }

  const shareToTwitter = () => {
    const text = `Just closed a ${trade.side.toUpperCase()} trade on ${trade.symbol}! P&L: ${trade.pnl && trade.pnl >= 0 ? "+" : ""}$${trade.pnl?.toFixed(2)} ${trade.pnl && trade.pnl >= 0 ? "✅" : "❌"}`
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`
    window.open(url, "_blank")
  }

  if (showHeaderButtons) {
    return (
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="ghost"
          onClick={downloadAsImage}
          disabled={isDownloading}
          className="flex items-center gap-2"
        >
          {isDownloading ? <Spinner /> : <Download className="h-4 w-4" />}
          {isDownloading ? "Downloading..." : "Download"}
        </Button>
        <Button size="sm" variant="ghost" onClick={shareToTwitter} className="flex items-center gap-2">
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <canvas ref={canvasRef} style={{ display: "none" }} />
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={downloadAsImage}
          disabled={isDownloading}
          className="flex items-center gap-2 bg-transparent"
        >
          {isDownloading ? <Spinner /> : <Download className="h-4 w-4" />}
          {isDownloading ? "Downloading..." : "Download"}
        </Button>
        <Button size="sm" variant="outline" onClick={shareToTwitter} className="flex items-center gap-2 bg-transparent">
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </div>
    </div>
  )
}
