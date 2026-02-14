"use client"

import { motion } from "motion/react"
import { Settings } from "lucide-react"

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-xs font-mono uppercase tracking-wider text-muted-foreground">
          Application Configuration
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col items-center justify-center py-20 text-center"
      >
        <Settings className="mb-4 h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Settings coming soon</p>
        <p className="mt-1 text-xs text-muted-foreground/60">
          Authentication, display preferences, and more
        </p>
      </motion.div>
    </div>
  )
}
