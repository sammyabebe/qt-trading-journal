import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BarChart3, TrendingUp, BookOpen, Tag, ArrowRight, CheckCircle2, Sparkles } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { ScrollReveal } from "@/components/ui/scroll-reveal"
import { StatsSection } from "@/components/landing/stats-section"
import { TestimonialsSection } from "@/components/landing/testimonials-section"

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="animate-float-slow absolute left-[10%] top-[20%] h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
        <div className="animate-float-medium absolute right-[15%] top-[40%] h-96 w-96 rounded-full bg-purple-500/10 blur-3xl" />
        <div className="animate-float-fast absolute bottom-[20%] left-[30%] h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="animate-float-slow absolute bottom-[30%] right-[20%] h-72 w-72 rounded-full bg-pink-500/10 blur-3xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-4 duration-700">
            <BarChart3 className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">{"QT Trading"}</span>
          </div>
          <nav className="flex items-center gap-4 animate-in fade-in slide-in-from-right-4 duration-700">
            <ThemeToggle />
            <Button asChild variant="ghost">
              <Link href="/auth/login">Sign in</Link>
            </Button>
            <Button asChild className="group">
              <Link href="/auth/sign-up">
                Get started
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden px-4 py-24 lg:py-32">
          {/* Gradient background */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 via-background to-background" />
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.1),transparent_50%)]" />

          <div className="container mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/50 px-4 py-2 text-sm backdrop-blur-sm animate-in fade-in zoom-in-95 duration-500 mb-16">
              <Sparkles className="h-4 w-4 text-primary animate-pulse" />
              <span>Professional Trading Analytics</span>
            </div>

            <h1 className="mb-6 text-balance text-5xl font-bold tracking-tight animate-in fade-in slide-in-from-bottom-4 duration-700 lg:text-7xl">
              Master Your Trading
              <span className="bg-gradient-to-r from-primary to-primary/50 bg-clip-text text-transparent">
                {" "}
                Journey
              </span>
            </h1>

            <p className="mx-auto mb-8 max-w-2xl text-balance text-lg text-muted-foreground animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
              Track trades, analyze performance, and elevate your strategy with advanced analytics. Join thousands of
              traders improving their edge.
            </p>

            <div className="flex items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
              <Button asChild size="lg" className="group">
                <Link href="/auth/sign-up">
                  Start free trial
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="group bg-transparent">
                <Link href="/auth/login">
                  Sign in
                  <ArrowRight className="ml-2 h-4 w-4 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
                </Link>
              </Button>
            </div>

            {/* Stats */}
            <StatsSection />
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-border/50 bg-muted/30 py-24">
          <div className="container mx-auto px-4">
            <div className="mb-12 text-center">
              <ScrollReveal direction="up">
                <h2 className="mb-4 text-3xl font-bold">Everything you need to excel</h2>
              </ScrollReveal>
              <ScrollReveal direction="up" delay={100}>
                <p className="mx-auto max-w-2xl text-muted-foreground">
                  Professional-grade tools designed for serious traders
                </p>
              </ScrollReveal>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              <ScrollReveal direction="up" delay={0}>
                <div className="group relative overflow-hidden rounded-xl border border-border/50 bg-card p-6 transition-all hover:scale-105 hover:border-primary/50 hover:shadow-xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  <div className="relative">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 transition-transform group-hover:scale-110">
                      <BarChart3 className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="mb-2 font-semibold">Advanced Analytics</h3>
                    <p className="text-sm text-muted-foreground">
                      Track P&L, win rate, drawdown, and performance metrics with beautiful interactive charts
                    </p>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up" delay={100}>
                <div className="group relative overflow-hidden rounded-xl border border-border/50 bg-card p-6 transition-all hover:scale-105 hover:border-primary/50 hover:shadow-xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  <div className="relative">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 transition-transform group-hover:scale-110">
                      <TrendingUp className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="mb-2 font-semibold">Trade Management</h3>
                    <p className="text-sm text-muted-foreground">
                      Log entries, exits, upload screenshots, and track all your trades with detailed notes
                    </p>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up" delay={200}>
                <div className="group relative overflow-hidden rounded-xl border border-border/50 bg-card p-6 transition-all hover:scale-105 hover:border-primary/50 hover:shadow-xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  <div className="relative">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 transition-transform group-hover:scale-110">
                      <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="mb-2 font-semibold">Trading Journal</h3>
                    <p className="text-sm text-muted-foreground">
                      Document strategies, emotions, and lessons learned to refine your trading psychology
                    </p>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up" delay={300}>
                <div className="group relative overflow-hidden rounded-xl border border-border/50 bg-card p-6 transition-all hover:scale-105 hover:border-primary/50 hover:shadow-xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  <div className="relative">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 transition-transform group-hover:scale-110">
                      <Tag className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="mb-2 font-semibold">Tag & Organize</h3>
                    <p className="text-sm text-muted-foreground">
                      Categorize trades with custom tags for pattern recognition and advanced analysis
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="py-24">
          <div className="container mx-auto px-4">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
              <ScrollReveal direction="left">
                <div className="flex flex-col justify-center">
                  <h2 className="mb-6 text-3xl font-bold">Built for serious traders</h2>
                  <div className="space-y-4">
                    <div className="flex items-start gap-4 rounded-lg border border-border/50 bg-card/50 p-4 transition-all hover:scale-105 hover:border-primary/50">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" />
                      <div>
                        <h3 className="font-semibold">Real-time Analytics</h3>
                        <p className="text-sm text-muted-foreground">Instant insights into your trading performance</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 rounded-lg border border-border/50 bg-card/50 p-4 transition-all hover:scale-105 hover:border-primary/50">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" />
                      <div>
                        <h3 className="font-semibold">Secure & Private</h3>
                        <p className="text-sm text-muted-foreground">Your data is encrypted and protected</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 rounded-lg border border-border/50 bg-card/50 p-4 transition-all hover:scale-105 hover:border-primary/50">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" />
                      <div>
                        <h3 className="font-semibold">Mobile Responsive</h3>
                        <p className="text-sm text-muted-foreground">Access your journal anywhere, anytime</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 rounded-lg border border-border/50 bg-card/50 p-4 transition-all hover:scale-105 hover:border-primary/50">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" />
                      <div>
                        <h3 className="font-semibold">Export & Backup</h3>
                        <p className="text-sm text-muted-foreground">Download your data in multiple formats</p>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="right" delay={200}>
                <div className="relative">
                  <div className="aspect-video overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-br from-primary/10 to-muted shadow-2xl">
                    <img
                      src="/images/qttrade2.png"
                      alt="Trading Dashboard Preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-6 -right-6 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
                  <div className="absolute -left-6 -top-6 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <TestimonialsSection />

        {/* CTA */}
        <section className="border-t border-border/50 bg-gradient-to-br from-primary/10 via-background to-background py-24">
          <div className="container mx-auto px-4 text-center">
            <ScrollReveal direction="up">
              <h2 className="mb-6 text-3xl font-bold">Ready to improve your trading?</h2>
            </ScrollReveal>
            <ScrollReveal direction="up" delay={100}>
              <p className="mx-auto mb-8 max-w-2xl text-muted-foreground">
                Join thousands of traders using TradeLog to track, analyze, and improve their performance.
              </p>
            </ScrollReveal>
            <ScrollReveal direction="fade" delay={200}>
              <Button asChild size="lg" className="group">
                <Link href="/auth/sign-up">
                  Get started for free
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </ScrollReveal>
          </div>
        </section>
      </main>
    </div>
  )
}
