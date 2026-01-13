"use client"

import { useRef, useEffect } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { TranscriptEntry, WarningLevel } from "@/lib/types"
import { MessageSquare, AlertTriangle, Shield } from "lucide-react"

interface TranscriptPanelProps {
  transcript: TranscriptEntry[]
  warningLevel: WarningLevel
}

export function TranscriptPanel({ transcript, warningLevel }: TranscriptPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [transcript])

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-border bg-card flex flex-col">
      {/* Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-muted-foreground" />
          <span className="font-medium">Live Transcript</span>
        </div>
        <div className="flex items-center gap-1">
          {[1, 2, 3].map((level) => (
            <div
              key={level}
              className={`w-2 h-2 rounded-full ${
                warningLevel >= level
                  ? level === 3
                    ? "bg-destructive"
                    : level === 2
                      ? "bg-orange-500"
                      : "bg-warning"
                  : "bg-muted"
              }`}
              title={`Warning level ${level}`}
            />
          ))}
        </div>
      </div>

      {/* Moderation Status */}
      <div className="px-4 py-2 bg-primary/5 border-b border-border flex items-center gap-2 text-xs text-muted-foreground">
        <Shield className="w-3 h-3" />
        <span>AI moderation active</span>
      </div>

      {/* Transcript */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {transcript.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground">
            <MessageSquare className="w-10 h-10 mb-3 opacity-50" />
            <p className="text-sm">Transcript will appear here</p>
            <p className="text-xs mt-1">Start speaking to see real-time transcription</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transcript.map((entry) => (
              <div
                key={entry.id}
                className={`p-3 rounded-lg ${
                  entry.flagged ? "bg-destructive/10 border border-destructive/20" : "bg-muted/50"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium">{entry.speaker}</span>
                  <span className="text-xs text-muted-foreground">{formatTime(entry.timestamp)}</span>
                </div>
                <p className="text-sm">{entry.text}</p>
                {entry.flagged && (
                  <div className="flex items-center gap-1 mt-2 text-xs text-destructive">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Flagged: {entry.violationType}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
