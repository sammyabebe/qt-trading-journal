import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { JournalPageContent } from "@/components/journal/journal-page-content"

export default async function JournalPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  const { data: entries } = await supabase
    .from("journal_entries")
    .select("*, trading_accounts(id, name, account_type)")
    .eq("user_id", user.id)
    .order("entry_date", { ascending: false })

  const { data: accounts } = await supabase.from("trading_accounts").select("*").eq("user_id", user.id)

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Trading Journal
            </h1>
            <p className="text-muted-foreground mt-1">Document setups, market analysis, and trading lessons</p>
          </div>
          <Button asChild className="shadow-lg">
            <Link href="/dashboard/journal/new">
              <Plus className="mr-2 h-4 w-4" />
              New Entry
            </Link>
          </Button>
        </div>

        <JournalPageContent entries={entries || []} accounts={accounts || []} />
      </div>
    </DashboardShell>
  )
}
