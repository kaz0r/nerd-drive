"use client"

import * as React from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { TopBar } from "@/components/dashboard/top-bar"
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [collapsed, setCollapsed] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  return (
    <div className="relative flex h-screen overflow-hidden bg-background">
      {/* Background texture — subtle grid inherited from landing page */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div
          className="absolute inset-0 opacity-[0.02] dark:opacity-[0.04]"
          style={{
            backgroundImage: `
              linear-gradient(to right, currentColor 1px, transparent 1px),
              linear-gradient(to bottom, currentColor 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />
        {/* Corner gradient accents */}
        <div className="absolute -left-32 -top-32 h-[40vh] w-[40vh] rounded-full bg-primary/[0.06] blur-[100px]" />
        <div className="absolute -bottom-32 -right-32 h-[40vh] w-[40vh] rounded-full bg-primary/[0.04] blur-[100px]" />
      </div>

      {/* Desktop Sidebar */}
      <div className="relative z-10 hidden md:flex">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((c) => !c)}
        />
      </div>

      {/* Mobile Sidebar (Sheet) */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[260px] p-0" showCloseButton={false}>
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Sidebar collapsed={false} onToggle={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main Column */}
      <div className="relative z-10 flex flex-1 flex-col overflow-hidden">
        <TopBar onMenuClick={() => setMobileOpen(true)} />

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>

        {/* Bottom status bar — operational readout */}
        <div className="flex h-6 shrink-0 items-center justify-between border-t border-border/30 bg-background/60 px-4 backdrop-blur-sm">
          <span className="text-[8px] font-mono uppercase tracking-[0.2em] text-muted-foreground/40">
            Nerd Drive // Console
          </span>
          <span className="text-[8px] font-mono uppercase tracking-[0.2em] text-muted-foreground/40">
            SYS:OK
          </span>
        </div>
      </div>
    </div>
  )
}
