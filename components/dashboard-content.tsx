"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { User } from "@supabase/supabase-js"
import type { Profile } from "@/lib/types"
import {
  Shield,
  Video,
  Users,
  LogOut,
  Loader2,
  Copy,
  Check,
  Share2,
  Mail,
  MessageSquare,
  UserPlus,
  Circle,
} from "lucide-react"
import Link from "next/link"

interface Contact {
  id: string
  contact_id: string
  status: string
  profile: Profile
}

interface DashboardContentProps {
  user: User
  profile: Profile | null
}

export function DashboardContent({ user, profile }: DashboardContentProps) {
  const [isCreating, setIsCreating] = useState(false)
  const [joinCode, setJoinCode] = useState("")
  const [isJoining, setIsJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showShareModal, setShowShareModal] = useState(false)
  const [createdRoomCode, setCreatedRoomCode] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loadingContacts, setLoadingContacts] = useState(true)
  const [addContactEmail, setAddContactEmail] = useState("")
  const [addingContact, setAddingContact] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const displayName = profile?.display_name || user.email?.split("@")[0] || "User"

  useEffect(() => {
    const fetchContacts = async () => {
      const { data } = await supabase
        .from("contacts")
        .select(`
          id,
          contact_id,
          status,
          profile:profiles!contacts_contact_id_fkey(*)
        `)
        .eq("user_id", user.id)
        .eq("status", "accepted")

      if (data) {
        setContacts(data as unknown as Contact[])
      }
      setLoadingContacts(false)
    }

    // Set user as online
    const setOnline = async () => {
      await supabase.from("profiles").update({ is_online: true, last_seen: new Date().toISOString() }).eq("id", user.id)
    }

    fetchContacts()
    setOnline()

    // Set offline on unmount
    return () => {
      supabase.from("profiles").update({ is_online: false, last_seen: new Date().toISOString() }).eq("id", user.id)
    }
  }, [user.id, supabase])

  const generateRoomCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    let code = ""
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return code
  }

  const handleCreateRoom = async () => {
    setIsCreating(true)
    setError(null)

    try {
      const roomCode = generateRoomCode()
      const { data, error: insertError } = await supabase
        .from("call_rooms")
        .insert({
          room_code: roomCode,
          host_id: user.id,
          status: "waiting",
        })
        .select()
        .single()

      if (insertError) throw insertError

      setCreatedRoomCode(data.room_code)
      setShowShareModal(true)
      setIsCreating(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create room")
      setIsCreating(false)
    }
  }

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!joinCode.trim()) return

    setIsJoining(true)
    setError(null)

    try {
      const { data: room, error: fetchError } = await supabase
        .from("call_rooms")
        .select("*")
        .eq("room_code", joinCode.toUpperCase().trim())
        .single()

      if (fetchError || !room) {
        throw new Error("Room not found. Please check the code and try again.")
      }

      if (room.status === "ended") {
        throw new Error("This call has already ended.")
      }

      router.push(`/call/${room.room_code}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to join room")
      setIsJoining(false)
    }
  }

  const handleSignOut = async () => {
    // Set offline before signing out
    await supabase.from("profiles").update({ is_online: false }).eq("id", user.id)
    await supabase.auth.signOut()
    router.push("/")
  }

  const copyRoomCode = async () => {
    if (!createdRoomCode) return
    await navigator.clipboard.writeText(createdRoomCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const shareViaEmail = () => {
    const subject = encodeURIComponent("Join my SecureCall video call")
    const body = encodeURIComponent(
      `Hi! Join my secure video call using this code: ${createdRoomCode}\n\nOr click this link: ${window.location.origin}/call/${createdRoomCode}`,
    )
    window.open(`mailto:?subject=${subject}&body=${body}`)
  }

  const shareViaSMS = () => {
    const text = encodeURIComponent(
      `Join my SecureCall: ${createdRoomCode} - ${window.location.origin}/call/${createdRoomCode}`,
    )
    window.open(`sms:?body=${text}`)
  }

  const shareViaWhatsApp = () => {
    const text = encodeURIComponent(
      `Join my SecureCall video call!\nCode: ${createdRoomCode}\nLink: ${window.location.origin}/call/${createdRoomCode}`,
    )
    window.open(`https://wa.me/?text=${text}`)
  }

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addContactEmail.trim()) return

    setAddingContact(true)
    setError(null)

    try {
      // Find user by email
      const { data: targetProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", addContactEmail.toLowerCase().trim())
        .single()

      if (!targetProfile) {
        throw new Error("User not found. They may need to sign up first.")
      }

      if (targetProfile.id === user.id) {
        throw new Error("You can't add yourself as a contact.")
      }

      // Check if already contacts
      const { data: existing } = await supabase
        .from("contacts")
        .select("id")
        .eq("user_id", user.id)
        .eq("contact_id", targetProfile.id)
        .single()

      if (existing) {
        throw new Error("Already in your contacts.")
      }

      // Add contact (auto-accept for demo purposes)
      await supabase.from("contacts").insert([
        { user_id: user.id, contact_id: targetProfile.id, status: "accepted" },
        { user_id: targetProfile.id, contact_id: user.id, status: "accepted" },
      ])

      // Refresh contacts
      const { data } = await supabase
        .from("contacts")
        .select(`
          id,
          contact_id,
          status,
          profile:profiles!contacts_contact_id_fkey(*)
        `)
        .eq("user_id", user.id)
        .eq("status", "accepted")

      if (data) {
        setContacts(data as unknown as Contact[])
      }

      setAddContactEmail("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add contact")
    } finally {
      setAddingContact(false)
    }
  }

  const joinCreatedRoom = () => {
    if (createdRoomCode) {
      router.push(`/call/${createdRoomCode}`)
    }
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg">SecureCall</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:block">Hi, {displayName}</span>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground">Start or join a secure video call</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-destructive/10 text-destructive border border-destructive/20">
              {error}
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column - Call Actions */}
            <div className="lg:col-span-2 space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                {/* Create Room Card */}
                <Card>
                  <CardHeader>
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                      <Video className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle>Start a New Call</CardTitle>
                    <CardDescription>Create a room and invite someone to join</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={handleCreateRoom} disabled={isCreating} className="w-full">
                      {isCreating ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          <Video className="w-4 h-4 mr-2" />
                          Create Room
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>

                {/* Join Room Card */}
                <Card>
                  <CardHeader>
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <CardTitle>Join a Call</CardTitle>
                    <CardDescription>Enter a room code to join an existing call</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleJoinRoom} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="joinCode">Room Code</Label>
                        <Input
                          id="joinCode"
                          placeholder="Enter 6-character code"
                          value={joinCode}
                          onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                          maxLength={6}
                          className="uppercase tracking-widest text-center font-mono"
                          disabled={isJoining}
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={isJoining || joinCode.length < 6}
                        className="w-full"
                        variant={joinCode.length === 6 ? "default" : "secondary"}
                      >
                        {isJoining ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Joining...
                          </>
                        ) : (
                          <>
                            <Users className="w-4 h-4 mr-2" />
                            {joinCode.length < 6 ? `Enter ${6 - joinCode.length} more characters` : "Join Room"}
                          </>
                        )}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Info Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">About AI Moderation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-3 gap-4 text-sm">
                    <div className="p-4 rounded-lg bg-warning/10 border border-warning/20">
                      <div className="font-medium text-warning-foreground mb-1">Warning 1</div>
                      <p className="text-muted-foreground">Soft banner notification</p>
                    </div>
                    <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
                      <div className="font-medium text-orange-700 dark:text-orange-400 mb-1">Warning 2</div>
                      <p className="text-muted-foreground">Stronger alert + temp mute</p>
                    </div>
                    <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                      <div className="font-medium text-destructive mb-1">Warning 3</div>
                      <p className="text-muted-foreground">Call automatically ends</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Contacts */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Contacts
                  </CardTitle>
                  <CardDescription>See who's online and ready to call</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Add Contact Form */}
                  <form onSubmit={handleAddContact} className="flex gap-2">
                    <Input
                      placeholder="Email address"
                      type="email"
                      value={addContactEmail}
                      onChange={(e) => setAddContactEmail(e.target.value)}
                      className="flex-1 text-sm"
                    />
                    <Button type="submit" size="sm" disabled={addingContact || !addContactEmail.trim()}>
                      {addingContact ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                    </Button>
                  </form>

                  {/* Contacts List */}
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {loadingContacts ? (
                      <div className="flex justify-center py-4">
                        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                      </div>
                    ) : contacts.length === 0 ? (
                      <div className="text-center py-6 text-sm text-muted-foreground">
                        <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No contacts yet</p>
                        <p className="text-xs mt-1">Add friends by their email</p>
                      </div>
                    ) : (
                      contacts.map((contact) => (
                        <div
                          key={contact.id}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback className="text-xs">
                                  {contact.profile?.display_name?.[0]?.toUpperCase() || "?"}
                                </AvatarFallback>
                              </Avatar>
                              <Circle
                                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 ${
                                  contact.profile?.is_online
                                    ? "text-green-500 fill-green-500"
                                    : "text-muted-foreground fill-muted"
                                }`}
                              />
                            </div>
                            <div>
                              <p className="text-sm font-medium">{contact.profile?.display_name || "Unknown"}</p>
                              <p className="text-xs text-muted-foreground">
                                {contact.profile?.is_online ? "Online" : "Offline"}
                              </p>
                            </div>
                          </div>
                          {contact.profile?.is_online && (
                            <Badge variant="secondary" className="text-xs">
                              Available
                            </Badge>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Share Room Modal */}
      <Dialog open={showShareModal} onOpenChange={setShowShareModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Room Created!</DialogTitle>
            <DialogDescription>Share the code below with your friend to invite them to the call</DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Room Code Display */}
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">Room Code</p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-4xl font-mono font-bold tracking-[0.3em]">{createdRoomCode}</span>
                <Button variant="ghost" size="icon" onClick={copyRoomCode}>
                  {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                </Button>
              </div>
              {copied && <p className="text-sm text-green-500 mt-2">Copied to clipboard!</p>}
            </div>

            {/* Share Options */}
            <div className="space-y-3">
              <p className="text-sm font-medium text-center">Share via</p>
              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant="outline"
                  onClick={shareViaEmail}
                  className="flex flex-col h-auto py-4 gap-2 bg-transparent"
                >
                  <Mail className="w-5 h-5" />
                  <span className="text-xs">Email</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={shareViaSMS}
                  className="flex flex-col h-auto py-4 gap-2 bg-transparent"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span className="text-xs">SMS</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={shareViaWhatsApp}
                  className="flex flex-col h-auto py-4 gap-2 bg-transparent"
                >
                  <Share2 className="w-5 h-5" />
                  <span className="text-xs">WhatsApp</span>
                </Button>
              </div>
            </div>

            {/* Join Button */}
            <Button onClick={joinCreatedRoom} className="w-full" size="lg">
              <Video className="w-4 h-4 mr-2" />
              Join Your Room Now
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
