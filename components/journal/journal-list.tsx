"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Pencil, Trash2, Calendar, ImageIcon, TrendingUp } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"

interface JournalEntry {
  id: string
  title: string
  content: string
  entry_date: string
  trade_id: string | null
  entry_type: string
  images: string[] | null
  trading_accounts?: {
    name: string
    account_type: string
  }
}

export function JournalList({ entries, accounts }: { entries: JournalEntry[]; accounts: any[] }) {
  const router = useRouter()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this journal entry?")) return

    setDeletingId(id)
    const supabase = createClient()
    const { error } = await supabase.from("journal_entries").delete().eq("id", id)

    if (error) {
      alert("Error deleting entry")
    } else {
      router.refresh()
    }
    setDeletingId(null)
  }

  const getEntryTypeColor = (type: string) => {
    switch (type) {
      case "setup":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200"
      case "market_analysis":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "lesson":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getEntryTypeLabel = (type: string) => {
    switch (type) {
      case "setup":
        return "High Probability Setup"
      case "market_analysis":
        return "Market Analysis"
      case "lesson":
        return "Lesson Learned"
      default:
        return "General"
    }
  }

  const isNewEntry = (entryDate: string) => {
    const now = new Date()
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000)
    return new Date(entryDate) > twoHoursAgo
  }

  if (entries.length === 0) {
    return (
      <Card className="border-2 border-dashed">
        <CardContent className="flex h-[400px] items-center justify-center">
          <div className="text-center space-y-4">
            <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="text-lg font-semibold">No journal entries yet</p>
              <p className="text-sm text-muted-foreground mt-1">Start documenting your trading journey</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {entries.map((entry) => (
        <Card
          key={entry.id}
          className="group hover:border-primary/50 hover:shadow-lg transition-all duration-300 md:hover:scale-[1.02] overflow-hidden cursor-pointer touch-manipulation active:scale-[0.98]"
          onClick={() => router.push(`/dashboard/journal/${entry.id}`)}
        >
          <div className="h-1 bg-gradient-to-r from-primary/60 via-primary to-primary/60" />
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-3 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Calendar className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                  <span className="text-xs font-medium text-muted-foreground">
                    {new Date(entry.entry_date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <Badge className={getEntryTypeColor(entry.entry_type)} variant="outline">
                    {getEntryTypeLabel(entry.entry_type)}
                  </Badge>
                  {entry.trade_id && (
                    <Badge variant="outline" className="h-5 text-[10px]">
                      Trade Linked
                    </Badge>
                  )}
                  {isNewEntry(entry.entry_date) && (
                    <Badge className="h-5 text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                      new
                    </Badge>
                  )}
                  {entry.trading_accounts && (
                    <Badge variant="secondary" className="h-5 text-[10px]">
                      {entry.trading_accounts.name}
                    </Badge>
                  )}
                  {entry.images && entry.images.length > 0 && (
                    <Badge variant="outline" className="h-5 text-[10px]">
                      <ImageIcon className="h-3 w-3 mr-1" />
                      {entry.images.length} {entry.images.length === 1 ? "image" : "images"}
                    </Badge>
                  )}
                </div>
                <h3 className="text-lg font-bold leading-tight group-hover:text-primary transition-colors">
                  {entry.title}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{entry.content}</p>
                {entry.images && entry.images.length > 0 && (
                  <div className="flex gap-2 mt-2">
                    {entry.images.slice(0, 3).map((img, idx) => (
                      <div key={idx} className="w-16 h-16 rounded-md overflow-hidden border flex-shrink-0">
                        <img src={img || "/placeholder.svg"} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                    {entry.images.length > 3 && (
                      <div className="w-16 h-16 rounded-md border flex items-center justify-center bg-muted text-xs font-medium flex-shrink-0">
                        +{entry.images.length - 3}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2 flex-shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 md:h-8 md:w-8"
                  onClick={(e) => {
                    e.stopPropagation()
                    router.push(`/dashboard/journal/${entry.id}/edit`)
                  }}
                >
                  <Pencil className="h-4 w-4 md:h-3.5 md:w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 md:h-8 md:w-8 hover:bg-destructive/10 hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(entry.id)
                  }}
                  disabled={deletingId === entry.id}
                >
                  <Trash2 className="h-4 w-4 md:h-3.5 md:w-3.5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
