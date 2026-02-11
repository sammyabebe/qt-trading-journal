import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export const metadata = {
  title: "Privacy Policy - QT Trading Journal",
  description: "Privacy policy and data protection information",
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Link href="/">
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
        <div className="prose prose-gray dark:prose-invert max-w-none">
          <p className="text-muted-foreground mb-6">Last updated: January 5, 2026</p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">1. Information We Collect</h2>
            <p className="mb-4">We collect information that you provide directly to us when you:</p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li>Create an account</li>
              <li>Use our trading journal features</li>
              <li>Connect your MT5 trading account</li>
              <li>Contact our support team</li>
            </ul>
            <p>This may include your email address, name, trading data, and usage information.</p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. How We Use Your Information</h2>
            <p className="mb-4">We use the information we collect to:</p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li>Provide, maintain, and improve our services</li>
              <li>Process and complete transactions</li>
              <li>Send you technical notices and support messages</li>
              <li>Respond to your comments and questions</li>
              <li>Analyze usage patterns to improve user experience</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. Cookies and Tracking</h2>
            <p className="mb-4">We use cookies and similar tracking technologies to:</p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li>
                <strong>Authentication Cookies:</strong> Essential for logging in and maintaining your session securely
              </li>
              <li>
                <strong>Preference Cookies:</strong> Remember your settings like sidebar state and theme preferences
              </li>
            </ul>
            <p>
              You can control cookie settings through your browser, but disabling cookies may affect the functionality
              of our service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. Data Storage and Security</h2>
            <p>
              Your trading data is stored securely using Supabase, a secure database platform. We implement appropriate
              security measures to protect your personal information from unauthorized access, alteration, or
              destruction. Your trading data is private and only accessible to you.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">5. Third-Party Services</h2>
            <p className="mb-4">We use the following third-party services:</p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li>
                <strong>Supabase:</strong> For authentication and database services
              </li>
              <li>
                <strong>Vercel:</strong> For hosting and deployment
              </li>
              <li>
                <strong>Google OAuth:</strong> For optional social login (if you choose to use it)
              </li>
            </ul>
            <p>These services have their own privacy policies governing the use of your information.</p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. Your Data Rights</h2>
            <p className="mb-4">You have the right to:</p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li>Access your personal data</li>
              <li>Correct inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Export your trading data</li>
              <li>Withdraw consent at any time</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Contact Us</h2>
            <p>
              If you have questions about this Privacy Policy, please contact us at{" "}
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
