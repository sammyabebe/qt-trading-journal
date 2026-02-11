"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Loader2 } from "lucide-react"

interface Trade {
  id: string
  pnl: number | null
  status: string
  [key: string]: any
}

export function BulkCloseTrades({ trades }: { trades: Trade[] }) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  // Count open trades (status is "opened")
  const openTrades = trades.filter((trade) => trade.status === "opened")
  const openTradeCount = openTrades.length

  const handleBulkClose = async () => {
    if (openTradeCount === 0) return

    setIsLoading(true)
    const supabase = createClient()

    try {
      // Update all open trades to closed status
      const { error } = await supabase
        .from("trades")
        .update({
          status: "closed",
          updated_at: new Date().toISOString(),
        })
        .eq("status", "opened")

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error("[v0] Bulk close error:", error)
      alert("Error closing trades")
    } finally {
      setIsLoading(false)
    }
  }

  // Don't show button if no open trades
  if (openTradeCount === 0) {
    return null
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Close All ({openTradeCount})
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Close All Open Trades?</AlertDialogTitle>
          <AlertDialogDescription>
            This will mark all {openTradeCount} open trade{openTradeCount !== 1 ? "s" : ""} as closed. This action
            cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction onClick={handleBulkClose} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Close All
        </AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  )
}
