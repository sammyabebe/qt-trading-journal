import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { TradesPageContent } from "@/components/trades/trades-page-content"

export default async function TradesPage({
  searchParams,
}: {
  searchParams: {
    account?: string
    dateFrom?: string
    dateTo?: string
    symbol?: string
    side?: string
    result?: string
  }
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  const { data: accounts } = await supabase.from("trading_accounts").select("*").eq("user_id", user.id).order("name")

  const { data: trades } = await supabase
    .from("trades")
    .select("*, trading_accounts(name, account_type)")
    .eq("user_id", user.id)
    .order("entry_date", { ascending: false })

  return <TradesPageContent initialTrades={trades || []} accounts={accounts || []} accountId={searchParams.account} />
}
