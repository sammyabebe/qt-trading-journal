import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, AlertCircle, Clock, CheckCircle } from "lucide-react"
import { SupportMessageActions } from "@/components/admin/support-message-actions"
import { AdminResponseForm } from "@/components/admin/admin-response-form"

export default async function SupportAdminPage() {
  const supabase = await createServerClient()

  // Check if user is authenticated
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/admin/login")
  }

  // Check if user has admin role
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()

  if (!profile?.is_admin) {
    redirect("/admin/login")
  }

  // Fetch support messages
  const { data: messages, error } = await supabase
    .from("support_messages")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching support messages:", error)
  }

  const openMessages = messages?.filter((m) => m.status === "open") || []
  const inProgressMessages = messages?.filter((m) => m.status === "in_progress") || []
  const resolvedMessages = messages?.filter((m) => m.status === "resolved") || []
  const criticalMessages = messages?.filter((m) => m.priority === "critical") || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Support Admin</h1>
        <p className="text-muted-foreground">Manage user support requests and messages</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{openMessages.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inProgressMessages.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{resolvedMessages.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{criticalMessages.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Messages List */}
      <Card>
        <CardHeader>
          <CardTitle>All Support Messages</CardTitle>
          <CardDescription>Review and respond to user inquiries</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {!messages || messages.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No support messages yet.</p>
            ) : (
              messages.map((message) => (
                <div key={message.id} className="border rounded-lg p-4 space-y-3 hover:bg-muted/50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{message.user_email}</span>
                        <Badge
                          variant={
                            message.status === "open"
                              ? "default"
                              : message.status === "in_progress"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {message.status}
                        </Badge>
                        <Badge
                          variant={message.priority === "critical" ? "destructive" : "outline"}
                          className={
                            message.priority === "high"
                              ? "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
                              : ""
                          }
                        >
                          {message.priority}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(message.created_at).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">{message.message}</p>

                      {message.admin_response && (
                        <div className="mt-3 p-3 rounded-md bg-primary/5 border border-primary/20">
                          <p className="text-xs font-semibold text-primary mb-1">Admin Response:</p>
                          <p className="text-sm">{message.admin_response}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <SupportMessageActions
                        messageId={message.id}
                        currentStatus={message.status}
                        currentPriority={message.priority}
                      />
                    </div>
                  </div>

                  <AdminResponseForm
                    messageId={message.id}
                    userEmail={message.user_email}
                    currentResponse={message.admin_response}
                  />
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
