import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { JournalForm } from "@/components/journal/journal-form"

export default async function NewJournalEntryPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  // Fetch trades for linking
  const { data: trades } = await supabase
    .from("trades")
    .select("id, symbol, entry_date")
    .eq("user_id", user.id)
    .order("entry_date", { ascending: false })

  return (
    <DashboardShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            New Journal Entry
          </h1>
          <p className="text-muted-foreground mt-1">
            Document high probability setups, market analysis, and trading lessons
          </p>
        </div>

        <JournalForm trades={trades || []} />
      </div>
    </DashboardShell>
  )
}
