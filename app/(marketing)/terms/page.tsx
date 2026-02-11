import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export const metadata = {
  title: "Terms of Service - QT Trading Journal",
  description: "Terms and conditions for using QT Trading Journal",
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Link href="/">
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
        <div className="prose prose-gray dark:prose-invert max-w-none">
          <p className="text-muted-foreground mb-6">Last updated: January 5, 2026</p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
            <p>
              By accessing and using QT Trading Journal ("the Service"), you accept and agree to be bound by the terms
              and provision of this agreement. If you do not agree to these terms, you should not use the Service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. Description of Service</h2>
            <p className="mb-4">
              QT Trading Journal provides a platform for traders to record, analyze, and track their trading activities.
              The Service includes:
            </p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li>Trade journaling and note-taking</li>
              <li>Performance analytics and statistics</li>
              <li>MT5 integration for automatic trade import</li>
              <li>Multiple trading account management</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. User Responsibilities</h2>
            <p className="mb-4">You agree to:</p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li>Provide accurate and complete registration information</li>
              <li>Maintain the security of your account credentials</li>
              <li>Be responsible for all activities under your account</li>
              <li>Not use the Service for any illegal or unauthorized purpose</li>
              <li>Not interfere with or disrupt the Service or servers</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. Trading Disclaimer</h2>
            <p className="mb-4">
              <strong>Important:</strong> QT Trading Journal is a journaling and analytics tool only. We do not provide
              financial advice, trading signals, or investment recommendations.
            </p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li>Trading involves substantial risk of loss</li>
              <li>Past performance does not guarantee future results</li>
              <li>You are solely responsible for your trading decisions</li>
              <li>We are not liable for any trading losses</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">5. Data Accuracy</h2>
            <p>
              While we strive to ensure accurate data import from MT5 and proper calculation of statistics, you are
              responsible for verifying the accuracy of your trading data. We are not liable for any errors or
              inaccuracies in imported trade data.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. Intellectual Property</h2>
            <p>
              The Service and its original content, features, and functionality are owned by QT Trading Journal and are
              protected by international copyright, trademark, and other intellectual property laws.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Termination</h2>
            <p>
              We may terminate or suspend your account and access to the Service immediately, without prior notice, for
              any reason, including breach of these Terms. You may also terminate your account at any time through the
              settings page.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">8. Limitation of Liability</h2>
            <p>
              In no event shall QT Trading Journal, its directors, employees, or agents be liable for any indirect,
              incidental, special, consequential, or punitive damages, including loss of profits, data, or other
              intangible losses resulting from your use of the Service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">9. Changes to Terms</h2>
            <p>
              We reserve the right to modify these terms at any time. We will notify users of any material changes by
              posting the new Terms of Service on this page and updating the "Last updated" date.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">10. Contact Information</h2>
            <p>
              For questions about these Terms, please contact us at{" "}
              <Link href="/support" className="text-primary hover:underline">
                our support page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
