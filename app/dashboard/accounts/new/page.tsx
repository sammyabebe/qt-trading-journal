import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { AccountForm } from "@/components/accounts/account-form"

export default async function NewAccountPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Trading Account</h1>
          <p className="text-muted-foreground">Add a new account to track separately</p>
        </div>
        <AccountForm />
      </div>
    </DashboardShell>
  )
}
