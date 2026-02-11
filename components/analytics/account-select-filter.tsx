"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRouter, useSearchParams } from "next/navigation"

export function AccountSelectFilter({ accounts, defaultValue }: { accounts: any[]; defaultValue?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleAccountChange = (value: string) => {
    const params = new URLSearchParams(searchParams)
    if (value === "all") {
      params.delete("account")
    } else {
      params.set("account", value)
    }
    router.push(`/dashboard/analytics?${params.toString()}`)
  }

  return (
    <Select defaultValue={defaultValue || "all"} onValueChange={handleAccountChange}>
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder="All Accounts" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Accounts</SelectItem>
        {accounts.map((account) => (
          <SelectItem key={account.id} value={account.id}>
            {account.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
