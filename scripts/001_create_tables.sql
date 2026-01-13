-- Create profiles table for user management
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create call_rooms table for video call sessions
CREATE TABLE IF NOT EXISTS public.call_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code TEXT UNIQUE NOT NULL,
  host_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  participant_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'ended')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

-- Create call_logs table for recording call history
CREATE TABLE IF NOT EXISTS public.call_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.call_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create moderation_events table for tracking violations
CREATE TABLE IF NOT EXISTS public.moderation_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.call_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  violation_type TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high')),
  transcript_snippet TEXT,
  warning_level INTEGER DEFAULT 1,
  action_taken TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_events ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Call rooms policies - users can see rooms they're part of
CREATE POLICY "rooms_select_participant" ON public.call_rooms FOR SELECT 
  USING (auth.uid() = host_id OR auth.uid() = participant_id);
CREATE POLICY "rooms_insert_host" ON public.call_rooms FOR INSERT 
  WITH CHECK (auth.uid() = host_id);
CREATE POLICY "rooms_update_participant" ON public.call_rooms FOR UPDATE 
  USING (auth.uid() = host_id OR auth.uid() = participant_id);

-- Call logs policies
CREATE POLICY "logs_select_participant" ON public.call_logs FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.call_rooms 
      WHERE call_rooms.id = call_logs.room_id 
      AND (call_rooms.host_id = auth.uid() OR call_rooms.participant_id = auth.uid())
    )
  );
CREATE POLICY "logs_insert_participant" ON public.call_logs FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Moderation events policies
CREATE POLICY "moderation_select_participant" ON public.moderation_events FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.call_rooms 
      WHERE call_rooms.id = moderation_events.room_id 
      AND (call_rooms.host_id = auth.uid() OR call_rooms.participant_id = auth.uid())
    )
  );
CREATE POLICY "moderation_insert_user" ON public.moderation_events FOR INSERT 
  WITH CHECK (auth.uid() = user_id);
