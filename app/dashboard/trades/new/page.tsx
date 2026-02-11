import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { TradeForm } from "@/components/trades/trade-form"

export default async function NewTradePage() {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error || !user) {
      console.log("[v0] Auth error or no user:", error?.message)
      redirect("/auth/login")
    }

    return (
      <DashboardShell>
        <div className="mx-auto max-w-2xl space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">New Trade</h1>
            <p className="text-muted-foreground">Add a new trade to your journal</p>
          </div>

          <TradeForm />
        </div>
      </DashboardShell>
    )
  } catch (error) {
    console.log("[v0] Failed to authenticate:", error)
    redirect("/auth/login")
  }
}
