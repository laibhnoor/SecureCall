"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { VideoControls } from "@/components/video-controls"
import { TranscriptPanel } from "@/components/transcript-panel"
import { WarningBanner } from "@/components/warning-banner"
import { CallEndedDialog } from "@/components/call-ended-dialog"
import type { TranscriptEntry, WarningLevel } from "@/lib/types"
import { Shield, Copy, Check, Users, Loader2, Info } from "lucide-react"
import Link from "next/link"

interface VideoCallRoomProps {
  roomCode: string
  roomId: string
  userId: string
  displayName: string
  isHost: boolean
}

export function VideoCallRoom({ roomCode, roomId, userId, displayName, isHost }: VideoCallRoomProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(true)
  const [isMicOn, setIsMicOn] = useState(true)
  const [isCameraOn, setIsCameraOn] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [warningLevel, setWarningLevel] = useState<WarningLevel>(0)
  const [currentWarning, setCurrentWarning] = useState<{ type: string; message: string } | null>(null)
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([])
  const [callEnded, setCallEnded] = useState(false)
  const [endReason, setEndReason] = useState<string>("")
  const [copied, setCopied] = useState(false)
  const [participantCount, setParticipantCount] = useState(1)

  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const localStreamRef = useRef<MediaStream | null>(null)

  const router = useRouter()
  const supabase = createClient()

  // Initialize local media
  useEffect(() => {
    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        })
        localStreamRef.current = stream
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream
        }
        setIsConnected(true)
      } catch {
        // Camera/mic access denied or unavailable
      }
      setIsConnecting(false)
    }

    initMedia()

    // Add demo transcript for preview
    const demoEntries: TranscriptEntry[] = [
      {
        id: "demo-1",
        speaker: displayName,
        text: "Hello! This is a demo of the transcript panel.",
        timestamp: Date.now() - 5000,
      },
      {
        id: "demo-2",
        speaker: "Participant",
        text: "Live transcription works when deployed to production with microphone access.",
        timestamp: Date.now() - 3000,
      },
    ]
    setTranscript(demoEntries)

    return () => {
      localStreamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [displayName])

  // Handle progressive warnings
  const handleWarning = useCallback(
    async (violationType: string, severity: string) => {
      const newWarningLevel = Math.min(warningLevel + 1, 3) as WarningLevel
      setWarningLevel(newWarningLevel)

      const warningMessages: Record<number, { type: string; message: string }> = {
        1: {
          type: "warning",
          message: `Content flagged: ${violationType}. Please maintain respectful communication.`,
        },
        2: {
          type: "severe",
          message: `Second violation detected. You have been temporarily muted. Please review guidelines.`,
        },
        3: {
          type: "critical",
          message: "Multiple violations detected. This call will now end.",
        },
      }

      setCurrentWarning(warningMessages[newWarningLevel])

      await supabase.from("moderation_events").insert({
        room_id: roomId,
        user_id: userId,
        violation_type: violationType,
        severity,
        warning_level: newWarningLevel,
        action_taken: newWarningLevel === 3 ? "call_ended" : newWarningLevel === 2 ? "muted" : "warning",
      })

      if (newWarningLevel === 2) {
        setIsMuted(true)
        setTimeout(() => setIsMuted(false), 10000)
      } else if (newWarningLevel === 3) {
        setTimeout(() => endCall("Multiple content violations detected"), 3000)
      }

      if (newWarningLevel < 3) {
        setTimeout(() => setCurrentWarning(null), 8000)
      }
    },
    [warningLevel, roomId, userId, supabase],
  )

  const endCall = async (reason: string) => {
    setCallEnded(true)
    setEndReason(reason)
    localStreamRef.current?.getTracks().forEach((track) => track.stop())

    await supabase.from("call_rooms").update({ status: "ended", ended_at: new Date().toISOString() }).eq("id", roomId)
    await supabase.from("call_logs").insert({
      room_id: roomId,
      user_id: userId,
      action: "call_ended",
      metadata: { reason },
    })
  }

  const toggleMic = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        setIsMicOn(audioTrack.enabled)
      }
    }
  }

  const toggleCamera = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled
        setIsCameraOn(videoTrack.enabled)
      }
    }
  }

  const copyRoomCode = async () => {
    await navigator.clipboard.writeText(roomCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (callEnded) {
    return <CallEndedDialog reason={endReason} onClose={() => router.push("/dashboard")} />
  }

  return (
    <div className="min-h-screen bg-background flex flex-col dark">
      {/* Header */}
      <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4 shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
            <Shield className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-semibold hidden sm:inline">SecureCall</span>
        </Link>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
            <Info className="w-3 h-3" />
            <span className="hidden sm:inline">Preview mode</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>{participantCount}</span>
          </div>
          <Button variant="outline" size="sm" onClick={copyRoomCode} className="gap-2 bg-transparent">
            <span className="font-mono">{roomCode}</span>
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </Button>
        </div>
      </header>

      {/* Warning Banner */}
      {currentWarning && (
        <WarningBanner
          type={currentWarning.type as "warning" | "severe" | "critical"}
          message={currentWarning.message}
          onDismiss={warningLevel < 3 ? () => setCurrentWarning(null) : undefined}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Video Area */}
        <div className="flex-1 p-4 flex flex-col gap-4">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 min-h-0">
            {/* Local Video */}
            <Card className="relative overflow-hidden bg-muted flex items-center justify-center">
              {isConnecting ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Connecting...</p>
                </div>
              ) : (
                <>
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${!isCameraOn ? "hidden" : ""}`}
                  />
                  {!isCameraOn && (
                    <div className="absolute inset-0 flex items-center justify-center bg-muted">
                      <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-2xl font-semibold text-primary">{displayName[0].toUpperCase()}</span>
                      </div>
                    </div>
                  )}
                  <div className="absolute bottom-3 left-3 px-2 py-1 bg-background/80 backdrop-blur-sm rounded text-sm">
                    {displayName} (You)
                  </div>
                  {isMuted && (
                    <div className="absolute top-3 right-3 px-2 py-1 bg-destructive text-destructive-foreground rounded text-xs">
                      Muted
                    </div>
                  )}
                </>
              )}
            </Card>

            {/* Remote Video / Waiting */}
            <Card className="relative overflow-hidden bg-muted flex items-center justify-center">
              <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover hidden" />
              <div className="flex flex-col items-center gap-4 text-center p-6">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <p className="font-medium mb-1">Waiting for participant</p>
                  <p className="text-sm text-muted-foreground">Share the room code to invite someone</p>
                </div>
                <Button variant="outline" size="sm" onClick={copyRoomCode} className="gap-2 bg-transparent">
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  Copy Room Code
                </Button>
              </div>
            </Card>
          </div>

          {/* Video Controls */}
          <VideoControls
            isMicOn={isMicOn && !isMuted}
            isCameraOn={isCameraOn}
            isMuted={isMuted}
            onToggleMic={toggleMic}
            onToggleCamera={toggleCamera}
            onEndCall={() => endCall("Call ended by user")}
          />
        </div>

        {/* Transcript Panel */}
        <TranscriptPanel transcript={transcript} warningLevel={warningLevel} />
      </div>
    </div>
  )
}
