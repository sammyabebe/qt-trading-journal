"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle2, XCircle, Loader2 } from "lucide-react"

interface MT5ApiTesterProps {
  tokens: Array<{
    id: string
    token: string
    name: string
    trading_accounts: {
      account_number: string
    }
  }>
}

export function MT5ApiTester({ tokens }: MT5ApiTesterProps) {
  const [testing, setTesting] = useState(false)
  const [result, setResult] = useState<{
    success: boolean
    message: string
    details?: any
  } | null>(null)

  const testAPI = async () => {
    if (tokens.length === 0) {
      setResult({
        success: false,
        message: "Please create a token first before testing",
      })
      return
    }

    setTesting(true)
    setResult(null)

    const testToken = tokens[0]
    const testPayload = {
      symbol: "EURUSD",
      side: "BUY",
      quantity: 0.1,
      entry_price: 1.085,
      exit_price: 1.092,
      entry_date: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      exit_date: new Date().toISOString(),
      pnl: 70.0,
      account_number: testToken.trading_accounts.account_number,
      ticket_id: `TEST-${Date.now()}`,
    }

    try {
      const response = await fetch("/api/mt5/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${testToken.token}`,
        },
        body: JSON.stringify(testPayload),
      })

      const data = await response.json()

      if (response.ok) {
        setResult({
          success: true,
          message: "API test successful! Test trade imported.",
          details: data,
        })
      } else {
        setResult({
          success: false,
          message: data.error || "API test failed",
          details: data,
        })
      }
    } catch (error) {
      setResult({
        success: false,
        message: `Network error: ${error instanceof Error ? error.message : "Unknown error"}`,
      })
    } finally {
      setTesting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Test API Connection</CardTitle>
        <CardDescription>Verify your MT5 import API is working correctly</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={testAPI} disabled={testing || tokens.length === 0} className="w-full">
          {testing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Testing...
            </>
          ) : (
            "Send Test Trade"
          )}
        </Button>

        {result && (
          <Alert variant={result.success ? "default" : "destructive"}>
            <div className="flex items-start gap-2">
              {result.success ? <CheckCircle2 className="h-5 w-5 text-green-600" /> : <XCircle className="h-5 w-5" />}
              <div className="flex-1">
                <AlertDescription>
                  <div className="font-semibold">{result.message}</div>
                  {result.details && (
                    <pre className="mt-2 text-xs overflow-auto bg-muted p-2 rounded">
                      {JSON.stringify(result.details, null, 2)}
                    </pre>
                  )}
                </AlertDescription>
              </div>
            </div>
          </Alert>
        )}

        {tokens.length === 0 && (
          <Alert>
            <AlertDescription>Create a journal token above to enable API testing.</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}
