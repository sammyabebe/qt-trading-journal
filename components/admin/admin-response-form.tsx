"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Send } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface AdminResponseFormProps {
  messageId: string
  userEmail: string
  currentResponse: string | null
}

export function AdminResponseForm({ messageId, userEmail, currentResponse }: AdminResponseFormProps) {
  const [isResponding, setIsResponding] = useState(false)
  const [response, setResponse] = useState(currentResponse || "")
  const [isSending, setIsSending] = useState(false)
  const router = useRouter()

  const handleSendResponse = async () => {
    if (!response.trim()) return

    setIsSending(true)
    try {
      const supabase = createBrowserClient()
      const { error } = await supabase
        .from("support_messages")
        .update({
          admin_response: response,
          updated_at: new Date().toISOString(),
        })
        .eq("id", messageId)

      if (error) throw error

      setIsResponding(false)
      router.refresh()
    } catch (error) {
      console.error("Error sending response:", error)
      alert("Failed to send response")
    } finally {
      setIsSending(false)
    }
  }

  if (!isResponding && !currentResponse) {
    return (
      <Button variant="outline" size="sm" onClick={() => setIsResponding(true)} className="mt-2">
        <Send className="h-3.5 w-3.5 mr-2" />
        Respond to User
      </Button>
    )
  }

  if (!isResponding && currentResponse) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setIsResponding(true)} className="mt-2">
        Edit Response
      </Button>
    )
  }

  return (
    <div className="mt-3 space-y-2 p-3 rounded-lg border-2 border-primary/20 bg-primary/5">
      <div className="text-xs font-semibold text-primary">Responding to: {userEmail}</div>
      <Textarea
        placeholder="Type your response..."
        value={response}
        onChange={(e) => setResponse(e.target.value)}
        rows={3}
        className="resize-none"
      />
      <div className="flex gap-2">
        <Button size="sm" onClick={handleSendResponse} disabled={isSending || !response.trim()}>
          <Send className="h-3.5 w-3.5 mr-2" />
          {isSending ? "Sending..." : "Send Response"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setIsResponding(false)
            setResponse(currentResponse || "")
          }}
        >
          Cancel
        </Button>
      </div>
    </div>
  )
}
