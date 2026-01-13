export interface Profile {
  id: string
  display_name: string | null
  avatar_url: string | null
  email?: string | null
  is_online?: boolean
  last_seen?: string
  created_at: string
  updated_at: string
}

export interface CallRoom {
  id: string
  room_code: string
  host_id: string
  participant_id: string | null
  status: "waiting" | "active" | "ended"
  created_at: string
  ended_at: string | null
}

export interface CallLog {
  id: string
  room_id: string
  user_id: string
  action: string
  metadata: Record<string, unknown> | null
  created_at: string
}

export interface ModerationEvent {
  id: string
  room_id: string
  user_id: string
  violation_type: string
  severity: "low" | "medium" | "high"
  transcript_snippet: string | null
  warning_level: number
  action_taken: string | null
  created_at: string
}

export interface TranscriptEntry {
  id: string
  speaker: string
  text: string
  timestamp: number
  flagged?: boolean
  violationType?: string
}

export type WarningLevel = 0 | 1 | 2 | 3
