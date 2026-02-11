import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export const metadata = {
  title: "FAQ - QT Trading Journal",
  description: "Frequently asked questions about QT Trading Journal",
}

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Link href="/">
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <h1 className="text-4xl font-bold mb-4">Frequently Asked Questions</h1>
        <p className="text-muted-foreground mb-8">Find answers to common questions about QT Trading Journal</p>

        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger>What is QT Trading Journal?</AccordionTrigger>
            <AccordionContent>
              QT Trading Journal is a professional trading journal application designed to help traders track, analyze,
              and improve their trading performance. It supports manual trade entry and automatic import from MetaTrader
              5.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-2">
            <AccordionTrigger>How do I connect MT5 to my journal?</AccordionTrigger>
            <AccordionContent>
              <ol className="list-decimal pl-6 space-y-2">
                <li>Go to Settings → MT5 Integration</li>
                <li>Create a new integration token</li>
                <li>Download the JournalEA.mq5 Expert Advisor</li>
                <li>Install it in your MT5 terminal (File → Open Data Folder → MQL5 → Experts)</li>
                <li>Compile the EA in MetaEditor</li>
                <li>Attach it to any chart with your API URL and token</li>
              </ol>
              <p className="mt-2">All closed trades will automatically sync to your journal.</p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-3">
            <AccordionTrigger>Is my trading data private?</AccordionTrigger>
            <AccordionContent>
              Yes, absolutely. Your trading data is private and only accessible to you. We use industry-standard
              encryption and security measures. Your data is stored in a secure database with row-level security
              enabled.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-4">
            <AccordionTrigger>Can I manage multiple trading accounts?</AccordionTrigger>
            <AccordionContent>
              Yes! You can create multiple trading accounts in Settings → Accounts. Each account can track different
              strategies, brokers, or trading styles. You can filter trades and statistics by account.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-5">
            <AccordionTrigger>What statistics does the journal track?</AccordionTrigger>
            <AccordionContent>
              The journal tracks comprehensive statistics including:
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Total P&L and ROI</li>
                <li>Win rate and profit factor</li>
                <li>Average win/loss amounts</li>
                <li>Best and worst trades</li>
                <li>Performance by symbol, day, and time</li>
                <li>Today's performance metrics</li>
              </ul>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-6">
            <AccordionTrigger>Can I add notes and screenshots to my trades?</AccordionTrigger>
            <AccordionContent>
              Yes, you can add detailed journal entries for each trade including notes, analysis, emotions, and lessons
              learned. You can also attach chart screenshots to document your setups and exits.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-7">
            <AccordionTrigger>Do you provide trading signals or advice?</AccordionTrigger>
            <AccordionContent>
              No. QT Trading Journal is purely a journaling and analytics tool. We do not provide trading signals,
              financial advice, or investment recommendations. You are solely responsible for your trading decisions.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-8">
            <AccordionTrigger>What browsers are supported?</AccordionTrigger>
            <AccordionContent>
              QT Trading Journal works best on modern browsers including Chrome, Firefox, Safari, and Edge. We recommend
              using the latest version of your browser for the best experience.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-9">
            <AccordionTrigger>How do I export my trading data?</AccordionTrigger>
            <AccordionContent>
              Currently, you can view all your trades and statistics within the app. Data export functionality is
              planned for a future update. Your data is always accessible and you can take screenshots of your
              statistics.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-10">
            <AccordionTrigger>I found a bug or have a feature request. How do I report it?</AccordionTrigger>
            <AccordionContent>
              Please visit our{" "}
              <Link href="/support" className="text-primary hover:underline">
                support page
              </Link>{" "}
              to report bugs or request features. We appreciate your feedback and continuously work to improve the
              platform.
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="mt-12 p-6 bg-muted rounded-lg">
          <h3 className="font-semibold mb-2">Still have questions?</h3>
          <p className="text-muted-foreground mb-4">
            If you can't find the answer you're looking for, feel free to contact our support team.
          </p>
          <Link href="/support">
            <Button>Contact Support</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
