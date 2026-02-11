import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { TagsPageContent } from "@/components/tags/tags-page-content"

export default async function TagsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch all tags for the user
  const { data: tags } = await supabase
    .from("tags")
    .select("*")
    .eq("user_id", user.id)
    .order("name", { ascending: true })

  // Fetch all accounts for the user
  const { data: accounts } = await supabase
    .from("trading_accounts")
    .select("id, name")
    .eq("user_id", user.id)
    .order("name", { ascending: true })

  return (
    <DashboardShell>
      <TagsPageContent tags={tags || []} accounts={accounts || []} />
    </DashboardShell>
  )
}
