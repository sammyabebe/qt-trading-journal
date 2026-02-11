import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import JournalDetailPageClient from "./page-client"

function isValidUUID(id: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  return uuidRegex.test(id)
}

export default async function JournalDetailPage({
  params,
}: {
  params: Promise<{ id: string }> // params is a Promise in Next.js 15+
}) {
  const { id } = await params // await params to get the actual id

  if (!isValidUUID(id)) {
    redirect("/dashboard/journal")
  }

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: entry } = await supabase
    .from("journal_entries")
    .select("*, trading_accounts(name, account_type)")
    .eq("id", id) // use the awaited id
    .eq("user_id", user.id)
    .single()

  if (!entry) {
    redirect("/dashboard/journal")
  }

  return <JournalDetailPageClient entry={entry} user={user} />
}
