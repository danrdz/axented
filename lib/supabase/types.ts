// Database type definitions — generated from Supabase schema
// Run: npx supabase gen types typescript --local > lib/supabase/types.ts
// after running migrations to keep this file in sync.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      founders: {
        Row: {
          id: string
          email: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          updated_at?: string
        }
      }
      waitlists: {
        Row: {
          id: string
          founder_id: string
          name: string
          description: string
          slug: string
          launch_date: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          founder_id: string
          name: string
          description: string
          slug: string
          launch_date: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          description?: string
          launch_date?: string
          updated_at?: string
        }
      }
      subscribers: {
        Row: {
          id: string
          waitlist_id: string
          email: string
          referral_code: string
          referred_by: string | null
          position: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          waitlist_id: string
          email: string
          referral_code: string
          referred_by?: string | null
          position: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          position?: number
          updated_at?: string
        }
      }
      referrals: {
        Row: {
          id: string
          waitlist_id: string
          referrer_id: string
          referee_id: string
          created_at: string
        }
        Insert: {
          id?: string
          waitlist_id: string
          referrer_id: string
          referee_id: string
          created_at?: string
        }
        Update: Record<string, never>
      }
      notifications: {
        Row: {
          id: string
          founder_id: string
          type: 'new_signup'
          payload: Json
          sent_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          founder_id: string
          type: 'new_signup'
          payload: Json
          sent_at?: string | null
          created_at?: string
        }
        Update: {
          sent_at?: string | null
        }
      }
    }
  }
}
