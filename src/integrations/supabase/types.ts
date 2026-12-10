export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      action_plans: {
        Row: {
          assumptions: NonNullable<Json>
          audience: string
          created_at: string
          description: string
          due_date: string | null
          id: string
          notes: string
          responsible: string
          result: string
          status: string
          strategy: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assumptions?: NonNullable<Json>
          audience?: string
          created_at?: string
          description?: string
          due_date?: string | null
          id?: string
          notes?: string
          responsible?: string
          result?: string
          status?: string
          strategy?: string
          title: string
          updated_at?: string
        }
        Update: {
          assumptions?: NonNullable<Json>
          audience?: string
          created_at?: string
          description?: string
          due_date?: string | null
          id?: string
          notes?: string
          responsible?: string
          result?: string
          status?: string
          strategy?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          record_id: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          record_id: string
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          record_id?: string
          table_name?: string
        }
        Relationships: []
      }
      confirmed_ministries: {
        Row: {
          active: boolean
          confirmed_at: string
          created_at: string
          department: string
          function_name: string
          id: string
          member_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          confirmed_at?: string
          created_at?: string
          department: string
          function_name?: string
          id?: string
          member_id: string
        }
        Update: {
          active?: boolean
          confirmed_at?: string
          created_at?: string
          department?: string
          function_name?: string
          id?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "confirmed_ministries_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "member_records"
            referencedColumns: ["id"]
          },
        ]
      }
      content_items: {
        Row: {
          archived: boolean
          author: string
          bible_reference: string
          bible_translation: string
          body: string
          capacity: number | null
          category: string
          created_at: string
          department: string
          description: string
          display_order: number
          end_at: string | null
          event_at: string | null
          id: string
          image_url: string
          kind: string
          location: string
          media_type: string
          media_url: string
          publication_authorized: boolean
          publish_at: string | null
          published: boolean
          recurrence: string
          title: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          author?: string
          bible_reference?: string
          bible_translation?: string
          body?: string
          capacity?: number | null
          category?: string
          created_at?: string
          department?: string
          description?: string
          display_order?: number
          end_at?: string | null
          event_at?: string | null
          id?: string
          image_url?: string
          kind: string
          location?: string
          media_type?: string
          media_url?: string
          publication_authorized?: boolean
          publish_at?: string | null
          published?: boolean
          recurrence?: string
          title: string
          updated_at?: string
          url?: string
        }
        Update: {
          archived?: boolean
          author?: string
          bible_reference?: string
          bible_translation?: string
          body?: string
          capacity?: number | null
          category?: string
          created_at?: string
          department?: string
          description?: string
          display_order?: number
          end_at?: string | null
          event_at?: string | null
          id?: string
          image_url?: string
          kind?: string
          location?: string
          media_type?: string
          media_url?: string
          publication_authorized?: boolean
          publish_at?: string | null
          published?: boolean
          recurrence?: string
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      demo_people: {
        Row: {
          category: string
          department: string
          id: string
          joined_on: string
          name: string
          session_id: string | null
          synthetic: boolean
        }
        ComputedFields: never
        Insert: {
          category?: string
          department?: string
          id?: string
          joined_on?: string
          name: string
          session_id?: string | null
          synthetic?: boolean
        }
        Update: {
          category?: string
          department?: string
          id?: string
          joined_on?: string
          name?: string
          session_id?: string | null
          synthetic?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "demo_people_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "demo_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      demo_sessions: {
        Row: {
          capability_hash: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          capability_hash: string
          created_at?: string
          id?: string
        }
        Update: {
          capability_hash?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      event_attendance: {
        Row: {
          attended_on: string
          created_at: string
          event_id: string
          id: string
          member_id: string
        }
        ComputedFields: never
        Insert: {
          attended_on: string
          created_at?: string
          event_id: string
          id?: string
          member_id: string
        }
        Update: {
          attended_on?: string
          created_at?: string
          event_id?: string
          id?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_attendance_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_attendance_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "member_records"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          created_at: string
          event_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_records: {
        Row: {
          amount_cents: number
          category: string
          created_at: string
          description: string
          id: string
          kind: string
          occurred_at: string
          reference: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          category?: string
          created_at?: string
          description?: string
          id?: string
          kind: string
          occurred_at?: string
          reference?: string
          verified?: boolean
        }
        Update: {
          amount_cents?: number
          category?: string
          created_at?: string
          description?: string
          id?: string
          kind?: string
          occurred_at?: string
          reference?: string
          verified?: boolean
        }
        Relationships: []
      }
      member_progress: {
        Row: {
          created_at: string
          id: string
          item_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_key?: string
          user_id?: string
        }
        Relationships: []
      }
      member_questionnaires: {
        Row: {
          baptized: boolean | null
          consent: boolean
          conversion_months: number | null
          conversion_other: string
          current_departments: string[]
          functions: string[]
          other_function: string
          previous_departments: string[]
          served_before: boolean | null
          serves_now: boolean | null
          updated_at: string
          user_id: string
          wants_to_serve: boolean | null
        }
        ComputedFields: never
        Insert: {
          baptized?: boolean | null
          consent?: boolean
          conversion_months?: number | null
          conversion_other?: string
          current_departments?: string[]
          functions?: string[]
          other_function?: string
          previous_departments?: string[]
          served_before?: boolean | null
          serves_now?: boolean | null
          updated_at?: string
          user_id: string
          wants_to_serve?: boolean | null
        }
        Update: {
          baptized?: boolean | null
          consent?: boolean
          conversion_months?: number | null
          conversion_other?: string
          current_departments?: string[]
          functions?: string[]
          other_function?: string
          previous_departments?: string[]
          served_before?: boolean | null
          serves_now?: boolean | null
          updated_at?: string
          user_id?: string
          wants_to_serve?: boolean | null
        }
        Relationships: []
      }
      member_records: {
        Row: {
          birth_date: string | null
          category: string
          city: string
          communication_consent: boolean
          consent_at: string
          created_at: string
          id: string
          membership_status: string
          ministry_role: string
          name: string
          phone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          category?: string
          city?: string
          communication_consent?: boolean
          consent_at?: string
          created_at?: string
          id?: string
          membership_status?: string
          ministry_role?: string
          name: string
          phone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          birth_date?: string | null
          category?: string
          city?: string
          communication_consent?: boolean
          consent_at?: string
          created_at?: string
          id?: string
          membership_status?: string
          ministry_role?: string
          name?: string
          phone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      membership_movements: {
        Row: {
          actor_id: string | null
          id: string
          kind: string
          member_id: string
          occurred_at: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          id?: string
          kind: string
          member_id: string
          occurred_at?: string
          reason?: string
        }
        Update: {
          actor_id?: string | null
          id?: string
          kind?: string
          member_id?: string
          occurred_at?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_movements_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "member_records"
            referencedColumns: ["id"]
          },
        ]
      }
      ministry_requests: {
        Row: {
          anonymous: boolean
          category: string
          consent: boolean
          contact: string
          created_at: string
          details: Json | null
          id: string
          internal_notes: string
          kind: string
          message: string
          name: string
          responsible: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          anonymous?: boolean
          category?: string
          consent: boolean
          contact?: string
          created_at?: string
          details?: Json | null
          id?: string
          internal_notes?: string
          kind: string
          message: string
          name?: string
          responsible?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          anonymous?: boolean
          category?: string
          consent?: boolean
          contact?: string
          created_at?: string
          details?: Json | null
          id?: string
          internal_notes?: string
          kind?: string
          message?: string
          name?: string
          responsible?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      page_visits: {
        Row: {
          day: string
          path: string
          visits: number
        }
        ComputedFields: never
        Insert: {
          day: string
          path: string
          visits?: number
        }
        Update: {
          day?: string
          path?: string
          visits?: number
        }
        Relationships: []
      }
      pastoral_identities: {
        Row: {
          created_at: string
          email: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          user_id?: string
        }
        Relationships: []
      }
      performed_baptisms: {
        Row: {
          created_at: string
          id: string
          member_id: string
          minister: string
          notes: string
          performed_on: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          member_id: string
          minister: string
          notes?: string
          performed_on: string
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: string
          minister?: string
          notes?: string
          performed_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "performed_baptisms_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "member_records"
            referencedColumns: ["id"]
          },
        ]
      }
      published_testimonies: {
        Row: {
          category: string
          featured: boolean
          id: string
          public_name: string
          published_at: string
          story: string
          title: string
        }
        ComputedFields: never
        Insert: {
          category: string
          featured?: boolean
          id: string
          public_name?: string
          published_at?: string
          story: string
          title: string
        }
        Update: {
          category?: string
          featured?: boolean
          id?: string
          public_name?: string
          published_at?: string
          story?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "published_testimonies_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "testimony_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      push_credentials: {
        Row: {
          encrypted_private_key: string
          id: string
          public_key: string
        }
        ComputedFields: never
        Insert: {
          encrypted_private_key: string
          id: string
          public_key: string
        }
        Update: {
          encrypted_private_key?: string
          id?: string
          public_key?: string
        }
        Relationships: []
      }
      push_deliveries: {
        Row: {
          claimed_at: string
          state: string
          subscription_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          state?: string
          subscription_id: string
          video_id: string
        }
        Update: {
          claimed_at?: string
          state?: string
          subscription_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_deliveries_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "push_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          user_id?: string
        }
        Relationships: []
      }
      quiz_results: {
        Row: {
          age_group: string
          correct_count: number
          created_at: string
          duration_seconds: number
          id: string
          is_public: boolean
          nickname: string
          score: number
        }
        ComputedFields: never
        Insert: {
          age_group: string
          correct_count: number
          created_at?: string
          duration_seconds: number
          id?: string
          is_public?: boolean
          nickname: string
          score: number
        }
        Update: {
          age_group?: string
          correct_count?: number
          created_at?: string
          duration_seconds?: number
          id?: string
          is_public?: boolean
          nickname?: string
          score?: number
        }
        Relationships: []
      }
      quiz_show_answers: {
        Row: {
          created_at: string
          id: string
          is_correct: boolean
          match_id: string
          participant_id: string
          points: number
          question_id: string
          response_ms: number
          selected_index: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_correct: boolean
          match_id: string
          participant_id: string
          points: number
          question_id: string
          response_ms: number
          selected_index: number
        }
        Update: {
          created_at?: string
          id?: string
          is_correct?: boolean
          match_id?: string
          participant_id?: string
          points?: number
          question_id?: string
          response_ms?: number
          selected_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "quiz_show_answers_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "quiz_show_matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_show_answers_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "quiz_show_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_show_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_show_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_show_matches: {
        Row: {
          access_code: string | null
          allow_late_join: boolean
          category: string
          created_at: string
          current_question_index: number
          difficulty: string
          finished_at: string | null
          host_id: string | null
          id: string
          mode: string
          paused_at: string | null
          pin: string | null
          question_ids: string[]
          question_snapshots: Json | null
          question_started_at: string | null
          response_seconds: number | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_code?: string | null
          allow_late_join?: boolean
          category: string
          created_at?: string
          current_question_index?: number
          difficulty: string
          finished_at?: string | null
          host_id?: string | null
          id?: string
          mode: string
          paused_at?: string | null
          pin?: string | null
          question_ids: string[]
          question_snapshots?: Json | null
          question_started_at?: string | null
          response_seconds?: number | null
          status?: string
          updated_at?: string
        }
        Update: {
          access_code?: string | null
          allow_late_join?: boolean
          category?: string
          created_at?: string
          current_question_index?: number
          difficulty?: string
          finished_at?: string | null
          host_id?: string | null
          id?: string
          mode?: string
          paused_at?: string | null
          pin?: string | null
          question_ids?: string[]
          question_snapshots?: Json | null
          question_started_at?: string | null
          response_seconds?: number | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      quiz_show_participants: {
        Row: {
          best_streak: number
          correct_answers: number
          finished_at: string | null
          guest_key: string | null
          id: string
          joined_at: string
          last_seen_at: string
          left_at: string | null
          match_id: string
          nickname: string
          nickname_key: string
          removed_at: string | null
          score: number
          streak: number
          token_hash: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          best_streak?: number
          correct_answers?: number
          finished_at?: string | null
          guest_key?: string | null
          id?: string
          joined_at?: string
          last_seen_at?: string
          left_at?: string | null
          match_id: string
          nickname: string
          nickname_key: string
          removed_at?: string | null
          score?: number
          streak?: number
          token_hash: string
          user_id?: string | null
        }
        Update: {
          best_streak?: number
          correct_answers?: number
          finished_at?: string | null
          guest_key?: string | null
          id?: string
          joined_at?: string
          last_seen_at?: string
          left_at?: string | null
          match_id?: string
          nickname?: string
          nickname_key?: string
          removed_at?: string | null
          score?: number
          streak?: number
          token_hash?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_show_participants_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "quiz_show_matches"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_show_questions: {
        Row: {
          active: boolean
          category: string
          correct_index: number
          created_at: string
          created_by: string | null
          difficulty: string
          explanation: string
          id: string
          image_url: string | null
          options: string[]
          prompt: string
          reference: string
          time_limit: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category: string
          correct_index: number
          created_at?: string
          created_by?: string | null
          difficulty: string
          explanation: string
          id?: string
          image_url?: string | null
          options: string[]
          prompt: string
          reference: string
          time_limit?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string
          correct_index?: number
          created_at?: string
          created_by?: string | null
          difficulty?: string
          explanation?: string
          id?: string
          image_url?: string | null
          options?: string[]
          prompt?: string
          reference?: string
          time_limit?: number
          updated_at?: string
        }
        Relationships: []
      }
      sermon_polls: {
        Row: {
          closes_at: string
          created_at: string
          id: string
          opens_at: string
          options: NonNullable<Json>
          results_mode: string
          status: string
          title: string
          week_start: string | null
        }
        ComputedFields: never
        Insert: {
          closes_at: string
          created_at?: string
          id?: string
          opens_at: string
          options: NonNullable<Json>
          results_mode?: string
          status?: string
          title?: string
          week_start?: string | null
        }
        Update: {
          closes_at?: string
          created_at?: string
          id?: string
          opens_at?: string
          options?: NonNullable<Json>
          results_mode?: string
          status?: string
          title?: string
          week_start?: string | null
        }
        Relationships: []
      }
      sermon_themes: {
        Row: {
          active: boolean
          created_at: string
          display_order: number
          id: string
          last_used_at: string | null
          theme: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          display_order?: number
          id?: string
          last_used_at?: string | null
          theme: string
        }
        Update: {
          active?: boolean
          created_at?: string
          display_order?: number
          id?: string
          last_used_at?: string | null
          theme?: string
        }
        Relationships: []
      }
      sermon_votes: {
        Row: {
          created_at: string
          option_index: number
          poll_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          option_index: number
          poll_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          option_index?: number
          poll_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sermon_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "sermon_polls"
            referencedColumns: ["id"]
          },
        ]
      }
      service_rotation_revisions: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          effective_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          config: NonNullable<Json>
          created_at?: string
          effective_at?: string
          id?: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          effective_at?: string
          id?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      submission_limits: {
        Row: {
          fingerprint: string
          last_submitted_at: string
        }
        ComputedFields: never
        Insert: {
          fingerprint: string
          last_submitted_at?: string
        }
        Update: {
          fingerprint?: string
          last_submitted_at?: string
        }
        Relationships: []
      }
      testimony_submissions: {
        Row: {
          anonymous: boolean
          category: string
          created_at: string
          id: string
          public_name: string
          publication_consent: boolean
          status: string
          story: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anonymous?: boolean
          category?: string
          created_at?: string
          id?: string
          public_name?: string
          publication_consent?: boolean
          status?: string
          story: string
          title: string
          user_id: string
        }
        Update: {
          anonymous?: boolean
          category?: string
          created_at?: string
          id?: string
          public_name?: string
          publication_consent?: boolean
          status?: string
          story?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      weekly_pastoral_job: {
        Row: {
          id: string
          lease_token: string | null
          lease_until: string | null
          paused: boolean
          reason: string
          retry_after: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id: string
          lease_token?: string | null
          lease_until?: string | null
          paused?: boolean
          reason?: string
          retry_after?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          lease_token?: string | null
          lease_until?: string | null
          paused?: boolean
          reason?: string
          retry_after?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      weekly_pastoral_summaries: {
        Row: {
          created_at: string
          generated_at: string | null
          metrics: NonNullable<Json>
          status: string
          summary: string
          week_end: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          generated_at?: string | null
          metrics?: NonNullable<Json>
          status?: string
          summary?: string
          week_end: string
          week_start: string
        }
        Update: {
          created_at?: string
          generated_at?: string | null
          metrics?: NonNullable<Json>
          status?: string
          summary?: string
          week_end?: string
          week_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      audit_report_export: {
        Args: {
          range_from: string
          range_to: string
          report_kind: string
          row_count: number
        }
        Returns: undefined
      }
      claim_push_delivery: {
        Args: { p_subscription: string; p_video: string }
        Returns: boolean
      }
      claim_weekly_pastoral_job: { Args: { p_week: string }; Returns: string }
      ensure_weekly_sermon_poll: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      finish_weekly_pastoral_job: {
        Args: {
          p_completed: boolean
          p_metrics: Json
          p_pause: boolean
          p_reason: string
          p_summary: string
          p_token: string
          p_week: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_pastor: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_pastoral_identity: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      quiz_show_access_code_hash: { Args: { code: string }; Returns: string }
      quiz_show_advance_match: { Args: { p_match_id: string }; Returns: Json }
      quiz_show_control: {
        Args: {
          p_action: string
          p_match_id: string
          p_participant_id?: string
        }
        Returns: undefined
      }
      quiz_show_join: {
        Args: {
          p_guest_key: string
          p_match_id: string
          p_nickname: string
          p_nickname_key: string
          p_token_hash: string
          p_user_id: string
        }
        Returns: string
      }
      quiz_show_leave: {
        Args: { p_participant_id: string; p_token_hash: string }
        Returns: undefined
      }
      quiz_show_save_round: {
        Args: { p_config: Json; p_id: string }
        Returns: string
      }
      quiz_show_submit_answer: {
        Args: {
          p_participant_id: string
          p_selected_index: number
          p_token_hash: string
        }
        Returns: Json
      }
      record_page_visit: { Args: { _path: string }; Returns: undefined }
      replace_sermon_poll_option: {
        Args: { p_index: number; p_poll: string; p_theme: string }
        Returns: undefined
      }
      reserve_submission: { Args: { _fingerprint: string }; Returns: boolean }
      resume_weekly_pastoral_job: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      save_rotation_revision: {
        Args: { p_config: Json; p_expected: string }
        Returns: string
      }
      sermon_poll_results: { Args: { p_id: string }; Returns: Json }
      weekly_pastoral_aggregates: { Args: { p_week: string }; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "member"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "member"],
    },
  },
} as const
