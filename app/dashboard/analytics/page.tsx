import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AnalyticsPageContent } from "@/components/analytics/analytics-page-content"

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: { account?: string }
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  const { data: trades } = await supabase
    .from("trades")
    .select("*")
    .eq("user_id", user.id)
    .order("entry_date", { ascending: true })

  const { data: accounts } = await supabase.from("trading_accounts").select("*").eq("user_id", user.id)

  return (
    <AnalyticsPageContent initialTrades={trades || []} accounts={accounts || []} accountId={searchParams.account} />
  )
}
