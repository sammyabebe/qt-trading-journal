"use client"

import type React from "react"
import { useState } from "react"
import { Sidebar } from "./sidebar"
import { Header } from "./header"
import { MobileSidebar } from "./mobile-sidebar"
import { SupportChat } from "@/components/support-chat"

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleMenuClick = () => {
    console.log("[v0] Mobile menu clicked, current state:", mobileMenuOpen)
    setMobileMenuOpen(true)
    console.log("[v0] Mobile menu state set to true")
  }

  const handleOpenChange = (open: boolean) => {
    console.log("[v0] Mobile menu open state changed to:", open)
    setMobileMenuOpen(open)
  }

  return (
    <div className="flex min-h-screen overflow-x-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col max-w-full overflow-x-hidden">
        <Header onMenuClick={handleMenuClick} />
        <MobileSidebar open={mobileMenuOpen} onOpenChange={handleOpenChange} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-full overflow-x-hidden">{children}</main>
      </div>
      <SupportChat />
    </div>
  )
}
