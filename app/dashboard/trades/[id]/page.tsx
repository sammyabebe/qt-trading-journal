import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { TradeDetails } from "@/components/trades/trade-details"

export default async function TradeDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  if (id === "new") {
    redirect("/dashboard/trades/new")
  }

  const supabase = await createClient()

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      redirect("/auth/login")
    }

    const { data: trade } = await supabase.from("trades").select("*").eq("id", id).eq("user_id", user.id).single()

    if (!trade) {
      notFound()
    }

    const { data: screenshots } = await supabase
      .from("trade_screenshots")
      .select("*")
      .eq("trade_id", id)
      .eq("user_id", user.id)

    return (
      <DashboardShell>
        <TradeDetails trade={trade} screenshots={screenshots || []} />
      </DashboardShell>
    )
  } catch (error) {
    console.error("[v0] Trade details auth error:", error)
    redirect("/auth/login")
  }
}
