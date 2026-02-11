"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Copy, Plus, Trash2, Download, CheckCircle2, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface Account {
  id: string
  name: string
  account_number: string
}

interface Token {
  id: string
  token: string
  name: string
  is_active: boolean
  last_used_at: string | null
  created_at: string
  trading_accounts: {
    name: string
    account_number: string
  }
}

export function MT5TokenManager({
  accounts,
  tokens,
}: {
  accounts: Account[]
  tokens: Token[]
}) {
  const router = useRouter()
  const [isCreating, setIsCreating] = useState(false)
  const [tokenName, setTokenName] = useState("")
  const [selectedAccount, setSelectedAccount] = useState("")
  const [error, setError] = useState("")
  const [copiedToken, setCopiedToken] = useState("")
  const [apiUrl, setApiUrl] = useState("")

  useEffect(() => {
    setApiUrl(`${window.location.origin}/api/mt5/import`)
  }, [])

  const generateToken = async () => {
    if (!tokenName || !selectedAccount) {
      setError("Please fill in all fields")
      return
    }

    setError("")
    setIsCreating(true)

    try {
      const response = await fetch("/api/mt5/token/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: tokenName,
          account_id: selectedAccount,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to create token")
      }

      setTokenName("")
      setSelectedAccount("")
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsCreating(false)
    }
  }

  const deleteToken = async (tokenId: string) => {
    if (!confirm("Are you sure you want to delete this token?")) return

    try {
      await fetch("/api/mt5/token/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token_id: tokenId }),
      })

      router.refresh()
    } catch (err) {
      console.error("Failed to delete token:", err)
    }
  }

  const copyToken = (token: string) => {
    navigator.clipboard.writeText(token)
    setCopiedToken(token)
    setTimeout(() => setCopiedToken(""), 2000)
  }

  const downloadEA = () => {
    const link = document.createElement("a")
    link.href = "/JournalEA.mq5"
    link.download = "JournalEA.mq5"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Setup Instructions</CardTitle>
          <CardDescription>Follow these steps to connect MT5 to your journal</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-semibold flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm">
                1
              </span>
              Download the Expert Advisor
            </h4>
            <p className="text-sm text-muted-foreground ml-8">
              Download JournalEA.mq5 and place it in your MT5 Experts folder
            </p>
            <Button variant="outline" size="sm" className="ml-8 bg-transparent" onClick={downloadEA}>
              <Download className="h-4 w-4 mr-2" />
              Download JournalEA.mq5
            </Button>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm">
                2
              </span>
              Generate a Journal Token
            </h4>
            <p className="text-sm text-muted-foreground ml-8">Create a token below and copy it for the next step</p>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm">
                3
              </span>
              Configure the EA in MT5
            </h4>
            <p className="text-sm text-muted-foreground ml-8">In MT5, drag the EA onto any chart, then enter:</p>
            <div className="ml-12 space-y-2">
              <div className="space-y-1">
                <p className="text-sm font-medium">API_URL:</p>
                <div className="flex items-center gap-2">
                  <code className="text-xs bg-muted px-3 py-2 rounded flex-1 font-mono">{apiUrl || "Loading..."}</code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(apiUrl)
                      setCopiedToken("api_url")
                      setTimeout(() => setCopiedToken(""), 2000)
                    }}
                    className="h-9 w-9 p-0 shrink-0"
                  >
                    {copiedToken === "api_url" ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">JOURNAL_TOKEN:</p>
                <p className="text-xs text-muted-foreground">Paste your generated token from below</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">ACCOUNT_NUMBER:</p>
                <p className="text-xs text-muted-foreground">Your MT5 account number (from Exness)</p>
              </div>
            </div>
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Important: Enable AutoTrading in MT5 and allow WebRequest to your domain in Tools → Options → Expert
              Advisors
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Create Token */}
      <Card>
        <CardHeader>
          <CardTitle>Generate Journal Token</CardTitle>
          <CardDescription>Create a new token for your MT5 Expert Advisor</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="token-name">Token Name</Label>
              <Input
                id="token-name"
                placeholder="e.g., My Live Account Token"
                value={tokenName}
                onChange={(e) => setTokenName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="account">Trading Account</Label>
              <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      {account.name} ({account.account_number})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button onClick={generateToken} disabled={isCreating}>
              <Plus className="h-4 w-4 mr-2" />
              {isCreating ? "Generating..." : "Generate Token"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Existing Tokens */}
      <Card>
        <CardHeader>
          <CardTitle>Your Tokens</CardTitle>
          <CardDescription>Manage your MT5 integration tokens</CardDescription>
        </CardHeader>
        <CardContent>
          {tokens.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tokens yet. Create one above to get started.</p>
          ) : (
            <div className="space-y-3">
              {tokens.map((token) => (
                <div key={token.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{token.name}</p>
                      {token.is_active ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-gray-400" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Account: {token.trading_accounts.name} ({token.trading_accounts.account_number})
                    </p>
                    <p className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded inline-block">
                      {token.token}
                    </p>
                    {token.last_used_at && (
                      <p className="text-xs text-muted-foreground">
                        Last used: {new Date(token.last_used_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => copyToken(token.token)} className="h-9 w-9 p-0">
                      {copiedToken === token.token ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => deleteToken(token.id)} className="h-9 w-9 p-0">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
