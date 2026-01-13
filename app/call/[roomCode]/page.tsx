import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { VideoCallRoom } from "@/components/video-call-room"

interface CallPageProps {
  params: Promise<{ roomCode: string }>
}

export default async function CallPage({ params }: CallPageProps) {
  const { roomCode } = await params
  const supabase = await createClient()

  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData?.user) {
    redirect("/auth/login")
  }

  const { data: room, error: roomError } = await supabase
    .from("call_rooms")
    .select("*")
    .eq("room_code", roomCode.toUpperCase())
    .single()

  if (roomError || !room) {
    redirect("/dashboard?error=room-not-found")
  }

  if (room.status === "ended") {
    redirect("/dashboard?error=call-ended")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", userData.user.id).single()

  const isHost = room.host_id === userData.user.id

  return (
    <VideoCallRoom
      roomCode={roomCode.toUpperCase()}
      roomId={room.id}
      userId={userData.user.id}
      displayName={profile?.display_name || userData.user.email?.split("@")[0] || "User"}
      isHost={isHost}
    />
  )
}
