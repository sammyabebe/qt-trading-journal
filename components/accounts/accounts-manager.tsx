"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Pencil, Trash2, Building, User, Trophy, TestTube } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useState } from "react"

interface TradingAccount {
  id: string
  name: string
  account_type: string
  broker: string | null
  account_number: string | null
  initial_balance: number | null
  is_default: boolean
}

export function AccountsManager({ accounts }: { accounts: TradingAccount[] }) {
  const router = useRouter()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this account?")) return

    setDeletingId(id)
    const supabase = createClient()
    const { error } = await supabase.from("trading_accounts").delete().eq("id", id)

    if (error) {
      alert("Error deleting account")
    } else {
      router.refresh()
    }
    setDeletingId(null)
  }

  const getAccountIcon = (type: string) => {
    switch (type) {
      case "Personal":
        return <User className="h-5 w-5" />
      case "Live":
        return <Building className="h-5 w-5" />
      case "PropFirm":
        return <Trophy className="h-5 w-5" />
      case "Demo":
        return <TestTube className="h-5 w-5" />
      default:
        return <User className="h-5 w-5" />
    }
  }

  const getAccountColor = (type: string) => {
    switch (type) {
      case "Personal":
        return "from-blue-500 to-blue-600"
      case "Live":
        return "from-emerald-500 to-emerald-600"
      case "PropFirm":
        return "from-amber-500 to-amber-600"
      case "Demo":
        return "from-gray-500 to-gray-600"
      default:
        return "from-primary to-primary/80"
    }
  }

  if (accounts.length === 0) {
    return (
      <Card className="border-2 border-dashed">
        <CardContent className="flex h-[400px] items-center justify-center">
          <div className="text-center space-y-4">
            <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Building className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="text-lg font-semibold">No trading accounts yet</p>
              <p className="text-sm text-muted-foreground mt-1">Add your first account to start tracking</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {accounts.map((account) => (
        <Card
          key={account.id}
          className="group hover:shadow-xl transition-all duration-300 hover:scale-105 overflow-hidden"
        >
          <div className={`h-2 bg-gradient-to-r ${getAccountColor(account.account_type)}`} />
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`h-12 w-12 rounded-xl bg-gradient-to-br ${getAccountColor(account.account_type)} flex items-center justify-center text-white shadow-lg`}
                >
                  {getAccountIcon(account.account_type)}
                </div>
                <div>
                  <CardTitle className="text-lg">{account.name}</CardTitle>
                  <Badge variant="secondary" className="mt-1">
                    {account.account_type}
                  </Badge>
                </div>
              </div>
              <div className="flex gap-1">
                <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                  <Link href={`/dashboard/accounts/${account.id}/edit`}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => handleDelete(account.id)}
                  disabled={deletingId === account.id}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {account.broker && (
              <div className="text-sm">
                <span className="text-muted-foreground">Broker:</span>
                <span className="ml-2 font-medium">{account.broker}</span>
              </div>
            )}
            {account.account_number && (
              <div className="text-sm">
                <span className="text-muted-foreground">Account #:</span>
                <span className="ml-2 font-mono">{account.account_number}</span>
              </div>
            )}
            {account.initial_balance && (
              <div className="text-sm">
                <span className="text-muted-foreground">Initial Balance:</span>
                <span className="ml-2 font-semibold text-emerald-600">${account.initial_balance.toLocaleString()}</span>
              </div>
            )}
            {account.is_default && (
              <Badge variant="outline" className="mt-2">
                Default Account
              </Badge>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
