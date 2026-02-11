"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Loader2, Download, Key, AlertCircle } from "lucide-react"

interface Account {
  id: string
  name: string
  account_number: string
  broker: string
}

interface Token {
  id: string
  token: string
  name: string
  is_active: boolean
  created_at: string
}

interface EADownloadSectionProps {
  accounts: Account[]
  tokens: Token[]
  userId: string
}

export function EADownloadSection({ accounts, tokens, userId }: EADownloadSectionProps) {
  const [selectedAccount, setSelectedAccount] = useState<string>("")
  const [selectedToken, setSelectedToken] = useState<string>("")
  const [isDownloading, setIsDownloading] = useState(false)
  const [showTokenForm, setShowTokenForm] = useState(!tokens.length)

  const handleDownloadEA = async () => {
    if (!selectedAccount || !selectedToken) {
      alert("Please select an account and token")
      return
    }

    setIsDownloading(true)

    try {
      const response = await fetch("/api/mt5/download-ea", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: selectedAccount,
          token: selectedToken,
        }),
      })

      if (!response.ok) throw new Error("Download failed")

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `JournalEA_${selectedAccount}.mq5`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      alert("Failed to download EA")
      console.error(error)
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Account Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Trading Account</CardTitle>
          <CardDescription>Choose which account to configure the EA for</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedAccount} onValueChange={setSelectedAccount}>
            <SelectTrigger>
              <SelectValue placeholder="Select an account..." />
            </SelectTrigger>
            <SelectContent>
              {accounts.map((account) => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name} ({account.account_number}) - {account.broker}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Token Selection or Creation */}
      <Card>
        <CardHeader>
          <CardTitle>API Token</CardTitle>
          <CardDescription>The EA uses this token to authenticate with the journal</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {tokens.length > 0 && (
            <Select value={selectedToken} onValueChange={setSelectedToken}>
              <SelectTrigger>
                <SelectValue placeholder="Select a token..." />
              </SelectTrigger>
              <SelectContent>
                {tokens
                  .filter((t) => t.is_active)
                  .map((token) => (
                    <SelectItem key={token.id} value={token.token}>
                      <div className="flex items-center gap-2">
                        {token.name}
                        {!token.is_active && <Badge variant="outline">Inactive</Badge>}
                      </div>
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          )}

          {!selectedToken && tokens.length > 0 && (
            <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 p-3 text-sm text-amber-700">
              <AlertCircle className="h-4 w-4" />
              <span>Please select a token</span>
            </div>
          )}

          <Button
            variant="outline"
            className="w-full gap-2 bg-transparent"
            onClick={() => setShowTokenForm(!showTokenForm)}
          >
            <Key className="h-4 w-4" />
            {tokens.length > 0 ? "Create New Token" : "Create Token"}
          </Button>

          {showTokenForm && (
            <div className="rounded-lg border border-dashed p-4">
              <p className="text-sm text-muted-foreground">
                Create a new token in your account settings, then select it here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Download EA */}
      <Card className="border-green-500/20 bg-green-500/5">
        <CardHeader>
          <CardTitle>Download EA</CardTitle>
          <CardDescription>The EA will be customized with your account settings</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            size="lg"
            className="w-full gap-2"
            onClick={handleDownloadEA}
            disabled={!selectedAccount || !selectedToken || isDownloading}
          >
            {isDownloading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating EA...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download JournalEA.mq5
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
