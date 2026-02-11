import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AccountForm } from "@/components/accounts/account-form"

export default async function EditAccountPage({ params }: { params: { id: string } }) {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch the account data
  const { data: account, error } = await supabase
    .from("trading_accounts")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single()

  if (error || !account) {
    redirect("/dashboard/accounts")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Edit Account</h1>
        <p className="text-muted-foreground mt-1">Update your trading account details</p>
      </div>
      <AccountForm account={account} />
    </div>
  )
}
