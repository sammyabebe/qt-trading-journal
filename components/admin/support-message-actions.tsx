"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreVertical } from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface SupportMessageActionsProps {
  messageId: string
  currentStatus: string
  currentPriority: string
}

export function SupportMessageActions({ messageId, currentStatus, currentPriority }: SupportMessageActionsProps) {
  const [isUpdating, setIsUpdating] = useState(false)
  const router = useRouter()

  const updateStatus = async (status: string) => {
    setIsUpdating(true)
    try {
      const supabase = createBrowserClient()
      const { error } = await supabase
        .from("support_messages")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", messageId)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error("Error updating status:", error)
    } finally {
      setIsUpdating(false)
    }
  }

  const updatePriority = async (priority: string) => {
    setIsUpdating(true)
    try {
      const supabase = createBrowserClient()
      const { error } = await supabase
        .from("support_messages")
        .update({ priority, updated_at: new Date().toISOString() })
        .eq("id", messageId)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error("Error updating priority:", error)
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" disabled={isUpdating}>
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Update Status</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => updateStatus("open")}>Mark as Open</DropdownMenuItem>
        <DropdownMenuItem onClick={() => updateStatus("in_progress")}>Mark as In Progress</DropdownMenuItem>
        <DropdownMenuItem onClick={() => updateStatus("resolved")}>Mark as Resolved</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Update Priority</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => updatePriority("low")}>Low Priority</DropdownMenuItem>
        <DropdownMenuItem onClick={() => updatePriority("normal")}>Normal Priority</DropdownMenuItem>
        <DropdownMenuItem onClick={() => updatePriority("high")}>High Priority</DropdownMenuItem>
        <DropdownMenuItem onClick={() => updatePriority("critical")}>Critical Priority</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
