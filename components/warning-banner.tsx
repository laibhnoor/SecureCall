"use client"

import { AlertTriangle, AlertCircle, XCircle, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface WarningBannerProps {
  type: "warning" | "severe" | "critical"
  message: string
  onDismiss?: () => void
}

export function WarningBanner({ type, message, onDismiss }: WarningBannerProps) {
  const styles = {
    warning: {
      bg: "bg-warning/10 border-warning/30",
      text: "text-warning-foreground",
      icon: AlertTriangle,
    },
    severe: {
      bg: "bg-orange-500/10 border-orange-500/30",
      text: "text-orange-700 dark:text-orange-400",
      icon: AlertCircle,
    },
    critical: {
      bg: "bg-destructive/10 border-destructive/30",
      text: "text-destructive",
      icon: XCircle,
    },
  }

  const { bg, text, icon: Icon } = styles[type]

  return (
    <div className={`${bg} border-b px-4 py-3 flex items-center justify-between animate-in slide-in-from-top`}>
      <div className="flex items-center gap-3">
        <Icon className={`w-5 h-5 ${text}`} />
        <p className={`text-sm font-medium ${text}`}>{message}</p>
      </div>
      {onDismiss && (
        <Button variant="ghost" size="sm" onClick={onDismiss} className={text}>
          <X className="w-4 h-4" />
        </Button>
      )}
    </div>
  )
}
