import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function ErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-6">
      <div className="w-full max-w-md">
        <Card className="border-border/50">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle className="text-2xl">Authentication Error</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {params?.error ? (
              <div className="space-y-2">
                <p className="text-center text-sm text-muted-foreground">{params.error}</p>
                {params.error.includes("not enabled") && (
                  <p className="text-center text-xs text-muted-foreground">
                    Google authentication needs to be configured in your Supabase project settings.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-center text-sm text-muted-foreground">
                An unexpected error occurred during authentication.
              </p>
            )}
            <div className="pt-4">
              <Button asChild className="w-full">
                <Link href="/auth/login">Try again</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
