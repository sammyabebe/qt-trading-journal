"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Spinner } from "@/components/ui/spinner"

interface AccountFormProps {
  account?: {
    id: string
    name: string
    account_type: string
    broker: string | null
    account_number: string | null
    initial_balance: number | null
    is_default: boolean
  }
}

export function AccountForm({ account }: AccountFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    name: account?.name || "",
    account_type: account?.account_type || "Personal",
    broker: account?.broker || "",
    account_number: account?.account_number || "",
    initial_balance: account?.initial_balance || 0,
    is_default: account?.is_default || false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setError("Not authenticated")
      setIsLoading(false)
      return
    }

    const accountData = {
      user_id: user.id,
      name: formData.name,
      account_type: formData.account_type,
      broker: formData.broker || null,
      account_number: formData.account_number || null,
      initial_balance: formData.initial_balance ? Number(formData.initial_balance) : null,
      is_default: formData.is_default,
    }

    try {
      if (account) {
        const { error } = await supabase.from("trading_accounts").update(accountData).eq("id", account.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from("trading_accounts").insert([accountData])
        if (error) throw error
      }

      router.push("/dashboard/accounts")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Account Name</Label>
              <Input
                id="name"
                placeholder="My Main Account"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="account_type">Account Type</Label>
              <Select
                value={formData.account_type}
                onValueChange={(value) => setFormData({ ...formData, account_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Personal">Personal</SelectItem>
                  <SelectItem value="Live">Live</SelectItem>
                  <SelectItem value="PropFirm">Prop Firm Challenge</SelectItem>
                  <SelectItem value="Demo">Demo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="broker">Broker</Label>
              <Input
                id="broker"
                placeholder="Interactive Brokers, TD Ameritrade, etc."
                value={formData.broker}
                onChange={(e) => setFormData({ ...formData, broker: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="account_number">Account Number</Label>
              <Input
                id="account_number"
                placeholder="123456789"
                value={formData.account_number}
                onChange={(e) => setFormData({ ...formData, account_number: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="initial_balance">Initial Balance</Label>
              <Input
                id="initial_balance"
                type="number"
                step="0.01"
                placeholder="10000.00"
                value={formData.initial_balance || ""}
                onChange={(e) => setFormData({ ...formData, initial_balance: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="is_default"
              checked={formData.is_default}
              onCheckedChange={(checked) => setFormData({ ...formData, is_default: !!checked })}
            />
            <Label htmlFor="is_default" className="cursor-pointer">
              Set as default account
            </Label>
          </div>

          {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

          <div className="flex gap-4">
            <Button type="submit" disabled={isLoading} className="flex items-center gap-2">
              {isLoading && <Spinner className="size-4" />}
              {isLoading ? "Saving..." : account ? "Update Account" : "Create Account"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
