import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { TradeForm } from "@/components/trades/trade-form"

export default async function EditTradePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  const { data: trade } = await supabase.from("trades").select("*").eq("id", id).eq("user_id", user.id).single()

  if (!trade) {
    notFound()
  }

  return (
    <DashboardShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Trade</h1>
          <p className="text-muted-foreground">Update trade details</p>
        </div>

        <TradeForm trade={trade} />
      </div>
    </DashboardShell>
  )
}
