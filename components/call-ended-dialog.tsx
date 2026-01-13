"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PhoneOff, Home } from "lucide-react"

interface CallEndedDialogProps {
  reason: string
  onClose: () => void
}

export function CallEndedDialog({ reason, onClose }: CallEndedDialogProps) {
  const isViolation = reason.toLowerCase().includes("violation")

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 dark">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div
            className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
              isViolation ? "bg-destructive/10" : "bg-muted"
            }`}
          >
            <PhoneOff className={`w-8 h-8 ${isViolation ? "text-destructive" : "text-muted-foreground"}`} />
          </div>
          <CardTitle className="text-2xl">Call Ended</CardTitle>
          <CardDescription>{reason}</CardDescription>
        </CardHeader>
        <CardContent>
          {isViolation && (
            <p className="text-sm text-muted-foreground mb-6">
              Our AI moderation system detected content that violated our community guidelines. Please review our terms
              of service for acceptable use.
            </p>
          )}
          <Button onClick={onClose} className="w-full">
            <Home className="w-4 h-4 mr-2" />
            Return to Dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
