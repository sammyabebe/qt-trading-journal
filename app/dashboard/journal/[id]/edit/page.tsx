import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { JournalForm } from "@/components/journal/journal-form"

export default async function EditJournalEntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  const { data: entry } = await supabase
    .from("journal_entries")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (!entry) {
    notFound()
  }

  const { data: trades } = await supabase
    .from("trades")
    .select("id, symbol, entry_date")
    .eq("user_id", user.id)
    .order("entry_date", { ascending: false })

  return (
    <DashboardShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Journal Entry</h1>
          <p className="text-muted-foreground">Update your journal entry</p>
        </div>

        <JournalForm entry={entry} trades={trades || []} />
      </div>
    </DashboardShell>
  )
}
