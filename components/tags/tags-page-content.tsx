"use client"

import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TagsManager } from "@/components/tags/tags-manager"

interface Account {
  id: string
  name: string
}

interface Tag {
  id: string
  name: string
  color: string
  account_id: string
}

export function TagsPageContent({ tags, accounts }: { tags: Tag[]; accounts: Account[] }) {
  const [selectedAccountId, setSelectedAccountId] = useState<string>("all")

  const filteredTags = selectedAccountId === "all" ? tags : tags.filter((tag) => tag.account_id === selectedAccountId)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Tags</h1>
        <p className="text-muted-foreground">Organize your trades with custom tags</p>
      </div>

      {accounts.length > 0 && (
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-muted-foreground">Filter by Account:</label>
          <Select value={selectedAccountId} onValueChange={setSelectedAccountId}>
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
        </div>
      )}

      <TagsManager tags={filteredTags} />
    </div>
  )
}
