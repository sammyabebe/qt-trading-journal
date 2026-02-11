import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProvider } from "@/components/theme-provider"
import "./globals.css"
import CookieConsent from "@/components/layout/cookie-consent"
import Footer from "@/components/layout/footer"

const _geist = Geist({ subsets: ["latin"], display: "swap" })
const _geistMono = Geist_Mono({ subsets: ["latin"], display: "swap" })

export const metadata: Metadata = {
  title: "Quarterly Theory Trading Journal - Master ICT Concepts",
  description:
    "Advanced trading journal for Quarterly Theory, Smart Money Concepts, and ICT traders. Track setups, analyze performance, and master institutional trading strategies.",
  keywords: [
    "Quarterly Theory",
    "ICT Trading",
    "Smart Money Concepts",
    "Trading Journal",
    "Forex Trading",
    "Institutional Trading",
    "Market Structure",
  ],
  authors: [{ name: "Quarterly Theory Trading" }],
  generator: "v0.app",
  openGraph: {
    title: "Quarterly Theory Trading Journal",
    description: "Master institutional trading with advanced analytics and performance tracking",
    type: "website",
  },
  icons: {
    icon: "/favicon.ico",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style>
          {`
            :root {
              --font-sans: "Geist", "Geist Fallback";
              --font-mono: "Geist Mono", "Geist Mono Fallback";
            }
          `}
        </style>
      </head>
      <body className={`font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
          <Footer />
          <CookieConsent />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
