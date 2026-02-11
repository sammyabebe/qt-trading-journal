"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2 } from "lucide-react"

export function MT5SetupGuide() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>MT5 Expert Advisor Setup Guide</CardTitle>
        <CardDescription>Follow these steps to install and configure the JournalEA in MetaTrader 5</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Before you begin, make sure you have created a Journal Token above and copied your API URL.
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              1
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Enable WebRequest in MT5</h4>
              <p className="text-sm text-muted-foreground">Open MT5 → Tools → Options → Expert Advisors</p>
              <ul className="ml-4 list-disc space-y-1 text-sm text-muted-foreground">
                <li>Check "Allow WebRequest for listed URL:"</li>
                <li>Add your domain (e.g., https://your-app.vercel.app)</li>
                <li>Click OK and restart MT5</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              2
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Download and Copy the EA File</h4>
              <p className="text-sm text-muted-foreground">Download JournalEA.mq5 using the button above, then:</p>
              <ul className="ml-4 list-disc space-y-1 text-sm text-muted-foreground">
                <li>Open MT5 → File → Open Data Folder</li>
                <li>Navigate to: MQL5/Experts/</li>
                <li>Copy JournalEA.mq5 into this folder</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              3
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Compile the Expert Advisor</h4>
              <p className="text-sm text-muted-foreground">In MT5:</p>
              <ul className="ml-4 list-disc space-y-1 text-sm text-muted-foreground">
                <li>Press F4 to open MetaEditor</li>
                <li>In Navigator, find: Experts → JournalEA.mq5</li>
                <li>Double-click to open it</li>
                <li>Click "Compile" button (or press F7)</li>
                <li>Wait for "0 error(s), 0 warning(s)" message</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              4
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Attach EA to Chart</h4>
              <p className="text-sm text-muted-foreground">Back in MT5:</p>
              <ul className="ml-4 list-disc space-y-1 text-sm text-muted-foreground">
                <li>Right-click in Navigator → Refresh (or press F5)</li>
                <li>You should now see JournalEA under "Expert Advisors"</li>
                <li>Drag JournalEA onto ANY chart (symbol doesn't matter)</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              5
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Configure EA Settings</h4>
              <p className="text-sm text-muted-foreground">When the settings window opens:</p>
              <ul className="ml-4 list-disc space-y-1 text-sm text-muted-foreground">
                <li>Go to "Inputs" tab</li>
                <li>
                  Set <strong>API_URL</strong> to your API URL (shown above)
                </li>
                <li>
                  Set <strong>JOURNAL_TOKEN</strong> to your token (copy from above)
                </li>
                <li>Leave CHECK_INTERVAL at 5 seconds</li>
                <li>Go to "Common" tab → Check "Allow live trading"</li>
                <li>Click OK</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              6
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">Verify It's Running</h4>
              <p className="text-sm text-muted-foreground">Check that everything is working:</p>
              <ul className="ml-4 list-disc space-y-1 text-sm text-muted-foreground">
                <li>Look for a smiley face icon ☺ in the top-right corner of your chart</li>
                <li>Open "Experts" tab at the bottom → Look for "Trading Journal EA initialized"</li>
                <li>Execute a test trade and check if it appears in your journal</li>
                <li>Monitor the "Last Used" timestamp of your token on this page</li>
              </ul>
            </div>
          </div>
        </div>

        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            <strong>Troubleshooting:</strong> If trades aren't importing, check the Experts tab for error messages.
            Common issues: incorrect API URL, missing token, WebRequest not enabled, or wrong account number.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
