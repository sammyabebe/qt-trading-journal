export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background to-muted">
      <div className="text-center space-y-4">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-lg font-medium">Authenticating...</p>
        <p className="text-sm text-muted-foreground">Please wait while we complete your sign in</p>
      </div>
    </div>
  )
}
