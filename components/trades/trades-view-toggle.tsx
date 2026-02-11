"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { TradesTable } from "@/components/trades/trades-table"
import { TradesGroupedView } from "@/components/trades/trades-grouped-view"

export function TradesViewToggle({ trades }: { trades: any[] }) {
  const [view, setView] = useState<"table" | "grouped">("table")

  return (
    <>
      <div className="flex gap-2">
        <Button variant={view === "table" ? "default" : "outline"} size="sm" onClick={() => setView("table")}>
          Table View
        </Button>
        <Button variant={view === "grouped" ? "default" : "outline"} size="sm" onClick={() => setView("grouped")}>
          Month/Week View
        </Button>
      </div>

      {view === "grouped" ? <TradesGroupedView trades={trades} /> : <TradesTable trades={trades} />}
    </>
  )
}
