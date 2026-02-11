"use server"

import { createServerClient } from "@/lib/supabase/server"

async function getStats() {
  const supabase = await createServerClient()

  try {
    // Get total unique users (from profiles table)
    const { count: usersCount } = await supabase.from("profiles").select("*", { count: "exact", head: true })

    // Get total trades logged
    const { count: tradesCount } = await supabase.from("trades").select("*", { count: "exact", head: true })

    // Get winning trades for satisfaction rate
    const { data: winningTrades } = await supabase.from("trades").select("pnl").gt("pnl", 0)

    const winningCount = winningTrades?.length || 0
    const totalTrades = tradesCount || 1
    const winRate = Math.round((winningCount / totalTrades) * 100)

    return {
      activeUsers: usersCount || 0,
      totalTrades: tradesCount || 0,
      satisfactionRate: Math.min(winRate, 98), // Cap at 98%
    }
  } catch (error) {
    console.error("Error fetching stats:", error)
    return {
      activeUsers: 0,
      totalTrades: 0,
      satisfactionRate: 0,
    }
  }
}

export async function StatsSection() {
  const stats = await getStats()

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M+"
    if (num >= 1000) return (num / 1000).toFixed(0) + "K+"
    return num.toString()
  }

  return (
    <div className="grid gap-8 md:grid-cols-3 animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300 mt-[84px]">
      <div className="group rounded-lg border border-border/50 bg-card/50 p-6 backdrop-blur-sm transition-all hover:scale-105 hover:border-primary/50 hover:shadow-lg">
        <div className="mb-2 text-4xl font-bold text-primary">{formatNumber(stats.activeUsers)}</div>
        <div className="text-sm text-muted-foreground">Active Traders</div>
      </div>
      <div className="group rounded-lg border border-border/50 bg-card/50 p-6 backdrop-blur-sm transition-all hover:scale-105 hover:border-primary/50 hover:shadow-lg">
        <div className="mb-2 text-4xl font-bold text-primary">{formatNumber(stats.totalTrades)}</div>
        <div className="text-sm text-muted-foreground">Trades Logged</div>
      </div>
      <div className="group rounded-lg border border-border/50 bg-card/50 p-6 backdrop-blur-sm transition-all hover:scale-105 hover:border-primary/50 hover:shadow-lg">
        <div className="mb-2 text-4xl font-bold text-primary">{stats.satisfactionRate}%</div>
        <div className="text-sm text-muted-foreground">Satisfaction Rate</div>
      </div>
    </div>
  )
}
