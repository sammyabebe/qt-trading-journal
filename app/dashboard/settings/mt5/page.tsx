import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { MT5TokenManager } from "@/components/mt5/mt5-token-manager"
import { MT5SetupGuide } from "@/components/mt5/mt5-setup-guide"
import { MT5ApiTester } from "@/components/mt5/mt5-api-tester"
import { Skeleton } from "@/components/ui/skeleton"

export default async function MT5SettingsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch trading accounts
  const { data: accounts } = await supabase
    .from("trading_accounts")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  // Fetch existing tokens
  const { data: tokens } = await supabase
    .from("journal_tokens")
    .select("*, trading_accounts(name, account_number)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">MT5 Integration</h1>
        <p className="text-muted-foreground mt-2">Connect your MetaTrader 5 account using the Expert Advisor</p>
      </div>

      <Suspense fallback={<Skeleton className="h-[400px]" />}>
        <MT5TokenManager accounts={accounts || []} tokens={tokens || []} />
      </Suspense>

      <MT5ApiTester tokens={tokens || []} />

      <MT5SetupGuide />
    </div>
  )
}
