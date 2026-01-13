"use client"

import { Button } from "@/components/ui/button"
import { Mic, MicOff, Video, VideoOff, PhoneOff } from "lucide-react"

interface VideoControlsProps {
  isMicOn: boolean
  isCameraOn: boolean
  isMuted: boolean
  onToggleMic: () => void
  onToggleCamera: () => void
  onEndCall: () => void
}

export function VideoControls({
  isMicOn,
  isCameraOn,
  isMuted,
  onToggleMic,
  onToggleCamera,
  onEndCall,
}: VideoControlsProps) {
  return (
    <div className="flex items-center justify-center gap-4 py-4">
      <Button
        variant={isMicOn ? "secondary" : "destructive"}
        size="lg"
        className="w-14 h-14 rounded-full"
        onClick={onToggleMic}
        disabled={isMuted}
        title={isMuted ? "Muted by system" : isMicOn ? "Mute microphone" : "Unmute microphone"}
      >
        {isMicOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
      </Button>

      <Button
        variant={isCameraOn ? "secondary" : "destructive"}
        size="lg"
        className="w-14 h-14 rounded-full"
        onClick={onToggleCamera}
        title={isCameraOn ? "Turn off camera" : "Turn on camera"}
      >
        {isCameraOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
      </Button>

      <Button variant="destructive" size="lg" className="w-14 h-14 rounded-full" onClick={onEndCall} title="End call">
        <PhoneOff className="w-6 h-6" />
      </Button>
    </div>
  )
}
