"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { JournalList } from "@/components/journal/journal-list"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface JournalEntry {
  id: string
  title: string
  content: string
  entry_date: string
  trade_id: string | null
  entry_type: string
  images: string[] | null
  account_id: string
  trading_accounts?: {
    name: string
    account_type: string
  }
}

export function JournalPageContent({ entries, accounts }: { entries: JournalEntry[]; accounts: any[] }) {
  const [selectedAccount, setSelectedAccount] = useState<string>("all")

  const filteredEntries = selectedAccount === "all" ? entries : entries.filter((e) => e.account_id === selectedAccount)

  const setupEntries = filteredEntries.filter((e) => e.entry_type === "setup") || []
  const marketAnalysis = filteredEntries.filter((e) => e.entry_type === "market_analysis") || []
  const lessons = filteredEntries.filter((e) => e.entry_type === "lesson") || []
  const psychology = filteredEntries.filter((e) => e.entry_type === "psychology") || []
  const general = filteredEntries.filter((e) => !e.entry_type || e.entry_type === "general") || []

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-muted-foreground">Filter by Account:</span>
        <Select value={selectedAccount} onValueChange={setSelectedAccount}>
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

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-2 gap-2 h-auto md:grid-cols-3 lg:grid-cols-6 lg:w-auto lg:h-10">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="setups">High Probability Setups</TabsTrigger>
          <TabsTrigger value="market">Market Analysis</TabsTrigger>
          <TabsTrigger value="lessons">Lessons Learned</TabsTrigger>
          <TabsTrigger value="psychology">Psychology</TabsTrigger>
          <TabsTrigger value="general">General</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <JournalList entries={filteredEntries} accounts={accounts || []} />
        </TabsContent>

        <TabsContent value="setups" className="mt-6">
          <JournalList entries={setupEntries} accounts={accounts || []} />
        </TabsContent>

        <TabsContent value="market" className="mt-6">
          <JournalList entries={marketAnalysis} accounts={accounts || []} />
        </TabsContent>

        <TabsContent value="lessons" className="mt-6">
          <JournalList entries={lessons} accounts={accounts || []} />
        </TabsContent>

        <TabsContent value="psychology" className="mt-6">
          <JournalList entries={psychology} accounts={accounts || []} />
        </TabsContent>

        <TabsContent value="general" className="mt-6">
          <JournalList entries={general} accounts={accounts || []} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
