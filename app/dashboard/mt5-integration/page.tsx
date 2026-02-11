import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EADownloadSection } from "@/components/mt5/ea-download-section"

async function MT5Content() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch user's accounts and tokens
  const { data: accounts } = await supabase
    .from("trading_accounts")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const { data: tokens } = await supabase.from("journal_tokens").select("*").eq("user_id", user.id)

  return <EADownloadSection accounts={accounts || []} tokens={tokens || []} userId={user.id} />
}

export default function MT5IntegrationPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">MT5 Integration</h1>
          <p className="text-muted-foreground">Download and configure your trading journal EA for MetaTrader 5</p>
        </div>

        <Card className="border-blue-500/20 bg-blue-500/5">
          <CardHeader>
            <CardTitle className="text-lg">How it works</CardTitle>
            <CardDescription>The EA automatically exports your trades to the journal</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>1. Download the EA customized for your account</p>
            <p>2. Add it to your MT5 terminal</p>
            <p>3. Attach it to any chart and open a trade</p>
            <p>4. Your trades sync automatically with timeframe and session data</p>
          </CardContent>
        </Card>

        <MT5Content />
      </div>
    </DashboardShell>
  )
}
