"use client"
import { CardStack } from "@/components/ui/card-stack"
import type React from "react"

import { cn } from "@/lib/utils"

const Highlight = ({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) => {
  return (
    <span
      className={cn(
        "font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-700/[0.2] dark:text-emerald-500 px-1 py-0.5",
        className,
      )}
    >
      {children}
    </span>
  )
}

const TESTIMONIALS = [
  {
    id: 0,
    name: "Sarah Chen",
    designation: "Day Trader",
    content: (
      <p>
        This trading journal completely changed how I <Highlight>track my trades</Highlight>. The analytics are so
        detailed, I can now see exactly where I'm losing money. Game changer!
      </p>
    ),
  },
  {
    id: 1,
    name: "Marcus Johnson",
    designation: "Swing Trader",
    content: (
      <p>
        I've been using this for 3 months and my consistency has improved dramatically.{" "}
        <Highlight>The monthly/weekly breakdown</Highlight> helps me identify my best trading periods.
      </p>
    ),
  },
  {
    id: 2,
    name: "Alex Rivera",
    designation: "Options Trader",
    content: (
      <p>
        Being able to <Highlight>download and share trade cards</Highlight> on social media has helped me stay
        accountable. The win/loss visualization is incredibly useful.
      </p>
    ),
  },
  {
    id: 3,
    name: "Jordan Smith",
    designation: "Forex Trader",
    content: (
      <p>
        The <Highlight>account filtering</Highlight> across all pages makes it so easy to compare performance between my
        different trading accounts. Best feature!
      </p>
    ),
  },
  {
    id: 4,
    name: "Emma Wilson",
    designation: "Prop Trader",
    content: (
      <p>
        The <Highlight>trading journal integration</Highlight> with my trades is exactly what I needed. Documenting my
        psychology alongside my results has improved my edge significantly.
      </p>
    ),
  },
]

export function TestimonialsSection() {
  return (
    <section className="border-t border-border/50 py-24 relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/5 via-background to-background" />

      <div className="container mx-auto px-4">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-3xl font-bold">What traders are saying</h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Join thousands of traders improving their performance with our platform
          </p>
        </div>

        <div className="flex justify-center">
          <CardStack items={TESTIMONIALS} />
        </div>
      </div>
    </section>
  )
}
