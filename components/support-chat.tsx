"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { MessageCircle, X, Send } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"

export function SupportChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState<{ from: "user" | "support"; text: string; time: string }[]>([])
  const [email, setEmail] = useState("")
  const [isStarted, setIsStarted] = useState(false)
  const [isSending, setIsSending] = useState(false)

  const handleSendMessage = async () => {
    if (!message.trim() || isSending) return

    const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
    setMessages([...messages, { from: "user", text: message, time: now }])
    setIsSending(true)

    try {
      const supabase = createBrowserClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      const { error } = await supabase.from("support_messages").insert({
        user_id: user?.id || null,
        email: email,
        message: message,
        status: "open",
        priority: "normal",
      })

      if (error) {
        console.error("Error saving support message:", error)
        throw error
      }

      setMessage("")

      // Auto-response
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            from: "support",
            text: "Thank you for your message. A support agent will review your inquiry shortly and get back to you via email.",
            time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
          },
        ])
      }, 1500)
    } catch (error) {
      console.error("Failed to send message:", error)
      setMessages((prev) => [
        ...prev,
        {
          from: "support",
          text: "Sorry, there was an error sending your message. Please try again.",
          time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
        },
      ])
    } finally {
      setIsSending(false)
    }
  }

  const handleStartChat = () => {
    if (!email.trim()) return
    setIsStarted(true)
    setMessages([
      {
        from: "support",
        text: "Welcome to TradeLog support! How can we help you today?",
        time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      },
    ])
  }

  return (
    <>
      {/* Chat Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg hover:scale-110 transition-transform z-50"
          size="icon"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-96 shadow-2xl z-50 animate-in slide-in-from-bottom-8 duration-300">
          <CardHeader className="bg-primary text-primary-foreground rounded-t-lg">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Support Chat</CardTitle>
                <CardDescription className="text-primary-foreground/80 text-xs">
                  {isStarted ? "We're here to help" : "Get help from our team"}
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/20"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {!isStarted ? (
              <div className="p-6 space-y-4">
                <p className="text-sm text-muted-foreground">
                  Please enter your email to start a conversation with our support team.
                </p>
                <div className="space-y-2">
                  <Input
                    placeholder="Your email address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleStartChat()}
                  />
                </div>
                <Button onClick={handleStartChat} className="w-full" disabled={!email.trim()}>
                  Start Chat
                </Button>
              </div>
            ) : (
              <>
                {/* Messages */}
                <div className="h-96 overflow-y-auto p-4 space-y-4">
                  {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[80%] rounded-lg px-4 py-2 ${
                          msg.from === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        }`}
                      >
                        <p className="text-sm">{msg.text}</p>
                        <p className="text-[10px] mt-1 opacity-70">{msg.time}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input */}
                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Type your message..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault()
                          handleSendMessage()
                        }
                      }}
                      className="min-h-[60px] max-h-[120px] resize-none"
                      disabled={isSending}
                    />
                    <Button onClick={handleSendMessage} size="icon" disabled={!message.trim() || isSending}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2">
                    Messages are reviewed by live agents. You'll receive a response via email.
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </>
  )
}
