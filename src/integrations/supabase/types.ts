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
      achievements: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          name: string
          points: number | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          points?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          points?: number | null
        }
        Relationships: []
      }
      attendance: {
        Row: {
          checked_in_at: string
          id: string
          is_late: boolean
          method: string
          profile_id: string | null
          recorded_by: string | null
          service_id: string
          visitor_id: string | null
        }
        Insert: {
          checked_in_at?: string
          id?: string
          is_late?: boolean
          method: string
          profile_id?: string | null
          recorded_by?: string | null
          service_id: string
          visitor_id?: string | null
        }
        Update: {
          checked_in_at?: string
          id?: string
          is_late?: boolean
          method?: string
          profile_id?: string | null
          recorded_by?: string | null
          service_id?: string
          visitor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attendance_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_visitor_id_fkey"
            columns: ["visitor_id"]
            isOneToOne: false
            referencedRelation: "visitors"
            referencedColumns: ["id"]
          },
        ]
      }
      branches: {
        Row: {
          contact_email: string | null
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_pilot: boolean | null
          latitude: number
          leader_name: string | null
          location: string
          longitude: number
          name: string
          pastor_bio: string | null
          pastor_image_url: string | null
          pastor_name: string | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          contact_email?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_pilot?: boolean | null
          latitude: number
          leader_name?: string | null
          location: string
          longitude: number
          name: string
          pastor_bio?: string | null
          pastor_image_url?: string | null
          pastor_name?: string | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          contact_email?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_pilot?: boolean | null
          latitude?: number
          leader_name?: string | null
          location?: string
          longitude?: number
          name?: string
          pastor_bio?: string | null
          pastor_image_url?: string | null
          pastor_name?: string | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      camp_activity_assignments: {
        Row: {
          created_at: string
          id: string
          registrant_id: string
          team_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          registrant_id: string
          team_id: string
        }
        Update: {
          created_at?: string
          id?: string
          registrant_id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "camp_activity_assignments_registrant_id_fkey"
            columns: ["registrant_id"]
            isOneToOne: true
            referencedRelation: "camp_registrants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "camp_activity_assignments_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "camp_activity_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      camp_activity_teams: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      camp_checkins: {
        Row: {
          checked_in_at: string | null
          checked_in_by: string | null
          checked_out_at: string | null
          created_at: string
          id: string
          registrant_id: string
        }
        Insert: {
          checked_in_at?: string | null
          checked_in_by?: string | null
          checked_out_at?: string | null
          created_at?: string
          id?: string
          registrant_id: string
        }
        Update: {
          checked_in_at?: string | null
          checked_in_by?: string | null
          checked_out_at?: string | null
          created_at?: string
          id?: string
          registrant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "camp_checkins_registrant_id_fkey"
            columns: ["registrant_id"]
            isOneToOne: true
            referencedRelation: "camp_registrants"
            referencedColumns: ["id"]
          },
        ]
      }
      camp_dorm_assignments: {
        Row: {
          created_at: string
          id: string
          registrant_id: string
          room_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          registrant_id: string
          room_id: string
        }
        Update: {
          created_at?: string
          id?: string
          registrant_id?: string
          room_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "camp_dorm_assignments_registrant_id_fkey"
            columns: ["registrant_id"]
            isOneToOne: true
            referencedRelation: "camp_registrants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "camp_dorm_assignments_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "camp_dorm_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      camp_dorm_rooms: {
        Row: {
          capacity: number
          created_at: string
          gender: string
          id: string
          is_reserved: boolean
          label: string | null
          leader_id: string | null
          name: string
          notes: string | null
        }
        Insert: {
          capacity?: number
          created_at?: string
          gender: string
          id?: string
          is_reserved?: boolean
          label?: string | null
          leader_id?: string | null
          name: string
          notes?: string | null
        }
        Update: {
          capacity?: number
          created_at?: string
          gender?: string
          id?: string
          is_reserved?: boolean
          label?: string | null
          leader_id?: string | null
          name?: string
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "camp_dorm_rooms_leader_id_fkey"
            columns: ["leader_id"]
            isOneToOne: false
            referencedRelation: "camp_registrants"
            referencedColumns: ["id"]
          },
        ]
      }
      camp_feedback: {
        Row: {
          accommodation_rating: number | null
          activities_rating: number | null
          additional_comments: string | null
          created_at: string
          favorite_part: string | null
          food_rating: number | null
          id: string
          improvements: string | null
          overall_rating: number
          registrant_id: string
          sessions_rating: number | null
          would_attend_again: string | null
        }
        Insert: {
          accommodation_rating?: number | null
          activities_rating?: number | null
          additional_comments?: string | null
          created_at?: string
          favorite_part?: string | null
          food_rating?: number | null
          id?: string
          improvements?: string | null
          overall_rating: number
          registrant_id: string
          sessions_rating?: number | null
          would_attend_again?: string | null
        }
        Update: {
          accommodation_rating?: number | null
          activities_rating?: number | null
          additional_comments?: string | null
          created_at?: string
          favorite_part?: string | null
          food_rating?: number | null
          id?: string
          improvements?: string | null
          overall_rating?: number
          registrant_id?: string
          sessions_rating?: number | null
          would_attend_again?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "camp_feedback_registrant_id_fkey"
            columns: ["registrant_id"]
            isOneToOne: true
            referencedRelation: "camp_registrants"
            referencedColumns: ["id"]
          },
        ]
      }
      camp_registrants: {
        Row: {
          branch_id: string | null
          campus_slug: string | null
          created_at: string
          email: string
          expectations: string | null
          gender: string
          id: string
          industry: string | null
          name: string
          phone: string | null
          receipt_url: string | null
        }
        Insert: {
          branch_id?: string | null
          campus_slug?: string | null
          created_at?: string
          email: string
          expectations?: string | null
          gender: string
          id?: string
          industry?: string | null
          name: string
          phone?: string | null
          receipt_url?: string | null
        }
        Update: {
          branch_id?: string | null
          campus_slug?: string | null
          created_at?: string
          email?: string
          expectations?: string | null
          gender?: string
          id?: string
          industry?: string | null
          name?: string
          phone?: string | null
          receipt_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "camp_registrants_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "camp_registrants_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches_public"
            referencedColumns: ["id"]
          },
        ]
      }
      camp_room_checklists: {
        Row: {
          bathroom_clean: boolean
          beds_intact: boolean
          check_type: string
          created_at: string
          fans_working: boolean
          floor_clean: boolean
          id: string
          lights_working: boolean
          notes: string | null
          room_id: string
          submitted_by: string
          windows_ok: boolean
        }
        Insert: {
          bathroom_clean?: boolean
          beds_intact?: boolean
          check_type: string
          created_at?: string
          fans_working?: boolean
          floor_clean?: boolean
          id?: string
          lights_working?: boolean
          notes?: string | null
          room_id: string
          submitted_by: string
          windows_ok?: boolean
        }
        Update: {
          bathroom_clean?: boolean
          beds_intact?: boolean
          check_type?: string
          created_at?: string
          fans_working?: boolean
          floor_clean?: boolean
          id?: string
          lights_working?: boolean
          notes?: string | null
          room_id?: string
          submitted_by?: string
          windows_ok?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "camp_room_checklists_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "camp_dorm_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "camp_room_checklists_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "camp_registrants"
            referencedColumns: ["id"]
          },
        ]
      }
      camp_team_members: {
        Row: {
          branch_id: string
          created_at: string
          id: string
          name: string
          team_id: string
        }
        Insert: {
          branch_id: string
          created_at?: string
          id?: string
          name: string
          team_id: string
        }
        Update: {
          branch_id?: string
          created_at?: string
          id?: string
          name?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "camp_team_members_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "camp_team_members_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "camp_team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "camp_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      camp_teams: {
        Row: {
          created_at: string
          id: string
          max_members: number
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          max_members?: number
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          max_members?: number
          name?: string
        }
        Relationships: []
      }
      community_members: {
        Row: {
          community_id: string
          id: string
          joined_at: string | null
          role: string | null
          user_id: string
        }
        Insert: {
          community_id: string
          id?: string
          joined_at?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          community_id?: string
          id?: string
          joined_at?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_members_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "missional_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_whatsapp_groups: {
        Row: {
          community_id: string
          created_at: string | null
          id: string
          name: string
          sort_order: number | null
          whatsapp_link: string
        }
        Insert: {
          community_id: string
          created_at?: string | null
          id?: string
          name: string
          sort_order?: number | null
          whatsapp_link: string
        }
        Update: {
          community_id?: string
          created_at?: string | null
          id?: string
          name?: string
          sort_order?: number | null
          whatsapp_link?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_whatsapp_groups_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "missional_communities"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          age_range: string | null
          attending_days: string[] | null
          career_stage: string | null
          confirmation_sent: boolean | null
          created_at: string | null
          email: string
          event_id: string | null
          event_name: string | null
          full_name: string
          heard_from: string | null
          id: string
          industry: string | null
          interests: string[] | null
          phone: string | null
          reminder_sent_1d: boolean | null
          reminder_sent_3d: boolean | null
          reminder_sent_7d: boolean | null
          thankyou_email_sent: boolean | null
          updated_at: string | null
        }
        Insert: {
          age_range?: string | null
          attending_days?: string[] | null
          career_stage?: string | null
          confirmation_sent?: boolean | null
          created_at?: string | null
          email: string
          event_id?: string | null
          event_name?: string | null
          full_name: string
          heard_from?: string | null
          id?: string
          industry?: string | null
          interests?: string[] | null
          phone?: string | null
          reminder_sent_1d?: boolean | null
          reminder_sent_3d?: boolean | null
          reminder_sent_7d?: boolean | null
          thankyou_email_sent?: boolean | null
          updated_at?: string | null
        }
        Update: {
          age_range?: string | null
          attending_days?: string[] | null
          career_stage?: string | null
          confirmation_sent?: boolean | null
          created_at?: string | null
          email?: string
          event_id?: string | null
          event_name?: string | null
          full_name?: string
          heard_from?: string | null
          id?: string
          industry?: string | null
          interests?: string[] | null
          phone?: string | null
          reminder_sent_1d?: boolean | null
          reminder_sent_3d?: boolean | null
          reminder_sent_7d?: boolean | null
          thankyou_email_sent?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_rsvps: {
        Row: {
          created_at: string | null
          event_id: string
          id: string
          status: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          event_id: string
          id?: string
          status?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          event_id?: string
          id?: string
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_rsvps_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_rsvps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_rsvps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          branch_id: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          end_date: string | null
          event_type: string | null
          external_attendee_count: number
          id: string
          image_url: string | null
          is_featured: boolean | null
          livestream_url: string | null
          location: string | null
          max_attendees: number | null
          registration_url: string | null
          start_date: string
          title: string
          updated_at: string | null
        }
        Insert: {
          branch_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          event_type?: string | null
          external_attendee_count?: number
          id?: string
          image_url?: string | null
          is_featured?: boolean | null
          livestream_url?: string | null
          location?: string | null
          max_attendees?: number | null
          registration_url?: string | null
          start_date: string
          title: string
          updated_at?: string | null
        }
        Update: {
          branch_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          event_type?: string | null
          external_attendee_count?: number
          id?: string
          image_url?: string | null
          is_featured?: boolean | null
          livestream_url?: string | null
          location?: string | null
          max_attendees?: number | null
          registration_url?: string | null
          start_date?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      follow_up_cases: {
        Row: {
          assigned_to: string | null
          created_at: string
          created_by: string | null
          id: string
          profile_id: string | null
          status: string
          updated_at: string
          visitor_id: string | null
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          profile_id?: string | null
          status?: string
          updated_at?: string
          visitor_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          profile_id?: string | null
          status?: string
          updated_at?: string
          visitor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "follow_up_cases_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follow_up_cases_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follow_up_cases_visitor_id_fkey"
            columns: ["visitor_id"]
            isOneToOne: false
            referencedRelation: "visitors"
            referencedColumns: ["id"]
          },
        ]
      }
      follow_up_events: {
        Row: {
          action: string
          actor: string | null
          case_id: string
          created_at: string
          from_user: string | null
          id: string
          to_user: string | null
        }
        Insert: {
          action: string
          actor?: string | null
          case_id: string
          created_at?: string
          from_user?: string | null
          id?: string
          to_user?: string | null
        }
        Update: {
          action?: string
          actor?: string | null
          case_id?: string
          created_at?: string
          from_user?: string | null
          id?: string
          to_user?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "follow_up_events_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "follow_up_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      missional_communities: {
        Row: {
          branch_id: string
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          leader_id: string | null
          location: string | null
          max_members: number | null
          meeting_day: string | null
          meeting_time: string | null
          name: string
          updated_at: string | null
          whatsapp_link: string | null
        }
        Insert: {
          branch_id: string
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          leader_id?: string | null
          location?: string | null
          max_members?: number | null
          meeting_day?: string | null
          meeting_time?: string | null
          name: string
          updated_at?: string | null
          whatsapp_link?: string | null
        }
        Update: {
          branch_id?: string
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          leader_id?: string | null
          location?: string | null
          max_members?: number | null
          meeting_day?: string | null
          meeting_time?: string | null
          name?: string
          updated_at?: string | null
          whatsapp_link?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "missional_communities_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "missional_communities_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "missional_communities_leader_id_fkey"
            columns: ["leader_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "missional_communities_leader_id_fkey"
            columns: ["leader_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          email: string
          id: string
          is_active: boolean | null
          source: string | null
          subscribed_at: string
          unsubscribed_at: string | null
        }
        Insert: {
          email: string
          id?: string
          is_active?: boolean | null
          source?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
        }
        Update: {
          email?: string
          id?: string
          is_active?: boolean | null
          source?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          message: string
          title: string
          type: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message: string
          title: string
          type?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string
          title?: string
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      pending_camp_coordinators: {
        Row: {
          assigned_by: string | null
          created_at: string | null
          email: string
          id: string
        }
        Insert: {
          assigned_by?: string | null
          created_at?: string | null
          email: string
          id?: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string | null
          email?: string
          id?: string
        }
        Relationships: []
      }
      post_comments: {
        Row: {
          author_id: string
          content: string
          created_at: string | null
          id: string
          post_id: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string | null
          id?: string
          post_id: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string | null
          id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          author_id: string
          branch_id: string | null
          comments_count: number | null
          community_id: string | null
          content: string
          created_at: string | null
          id: string
          image_url: string | null
          is_pinned: boolean | null
          likes_count: number | null
          post_type: string | null
          updated_at: string | null
        }
        Insert: {
          author_id: string
          branch_id?: string | null
          comments_count?: number | null
          community_id?: string | null
          content: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          is_pinned?: boolean | null
          likes_count?: number | null
          post_type?: string | null
          updated_at?: string | null
        }
        Update: {
          author_id?: string
          branch_id?: string | null
          comments_count?: number | null
          community_id?: string | null
          content?: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          is_pinned?: boolean | null
          likes_count?: number | null
          post_type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "missional_communities"
            referencedColumns: ["id"]
          },
        ]
      }
      ppegg_activities: {
        Row: {
          activity_type: string
          community_id: string
          completed: boolean | null
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          scheduled_date: string | null
          title: string
        }
        Insert: {
          activity_type: string
          community_id: string
          completed?: boolean | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          scheduled_date?: string | null
          title: string
        }
        Update: {
          activity_type?: string
          community_id?: string
          completed?: boolean | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          scheduled_date?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "ppegg_activities_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "missional_communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ppegg_activities_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ppegg_activities_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          branch_id: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          branch_id?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          branch_id?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches_public"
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
      resource_comments: {
        Row: {
          author_id: string
          content: string
          created_at: string
          id: string
          resource_id: string
          updated_at: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          id?: string
          resource_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          resource_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_comments_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_likes: {
        Row: {
          created_at: string
          id: string
          resource_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          resource_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          resource_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_likes_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      resources: {
        Row: {
          author_id: string | null
          category: string | null
          comments_count: number | null
          content_body: string | null
          content_type: string
          created_at: string | null
          description: string | null
          duration_minutes: number | null
          external_link: string | null
          id: string
          is_featured: boolean | null
          is_published: boolean | null
          likes_count: number | null
          media_url: string | null
          published_at: string | null
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          updated_at: string | null
          view_count: number | null
        }
        Insert: {
          author_id?: string | null
          category?: string | null
          comments_count?: number | null
          content_body?: string | null
          content_type?: string
          created_at?: string | null
          description?: string | null
          duration_minutes?: number | null
          external_link?: string | null
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          likes_count?: number | null
          media_url?: string | null
          published_at?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string | null
          view_count?: number | null
        }
        Update: {
          author_id?: string | null
          category?: string | null
          comments_count?: number | null
          content_body?: string | null
          content_type?: string
          created_at?: string | null
          description?: string | null
          duration_minutes?: number | null
          external_link?: string | null
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          likes_count?: number | null
          media_url?: string | null
          published_at?: string | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "resources_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resources_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sermons: {
        Row: {
          audio_url: string | null
          branch_id: string | null
          content_category: string | null
          created_at: string | null
          description: string | null
          duration_minutes: number | null
          id: string
          is_featured: boolean | null
          published_date: string | null
          series_name: string | null
          speaker: string | null
          thumbnail_url: string | null
          title: string
          video_url: string | null
          view_count: number | null
        }
        Insert: {
          audio_url?: string | null
          branch_id?: string | null
          content_category?: string | null
          created_at?: string | null
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_featured?: boolean | null
          published_date?: string | null
          series_name?: string | null
          speaker?: string | null
          thumbnail_url?: string | null
          title: string
          video_url?: string | null
          view_count?: number | null
        }
        Update: {
          audio_url?: string | null
          branch_id?: string | null
          content_category?: string | null
          created_at?: string | null
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_featured?: boolean | null
          published_date?: string | null
          series_name?: string | null
          speaker?: string | null
          thumbnail_url?: string | null
          title?: string
          video_url?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sermons_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sermons_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches_public"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          branch_id: string | null
          created_at: string
          created_by: string | null
          ends_at: string
          id: string
          service_type: string
          starts_at: string
          title: string
        }
        Insert: {
          branch_id?: string | null
          created_at?: string
          created_by?: string | null
          ends_at: string
          id?: string
          service_type: string
          starts_at: string
          title: string
        }
        Update: {
          branch_id?: string | null
          created_at?: string
          created_by?: string | null
          ends_at?: string
          id?: string
          service_type?: string
          starts_at?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches_public"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_id: string
          earned_at: string | null
          id: string
          user_id: string
        }
        Insert: {
          achievement_id: string
          earned_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          earned_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          branch_id: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          branch_id?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          branch_id?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches_public"
            referencedColumns: ["id"]
          },
        ]
      }
      visitors: {
        Row: {
          branch_id: string | null
          consent_at: string | null
          consent_messages: boolean
          created_at: string
          email: string | null
          full_name: string
          id: string
          phone: string | null
          profile_id: string | null
        }
        Insert: {
          branch_id?: string | null
          consent_at?: string | null
          consent_messages?: boolean
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          phone?: string | null
          profile_id?: string | null
        }
        Update: {
          branch_id?: string | null
          consent_at?: string | null
          consent_messages?: boolean
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "visitors_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitors_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitors_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitors_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      branches_public: {
        Row: {
          created_at: string | null
          description: string | null
          id: string | null
          image_url: string | null
          is_pilot: boolean | null
          latitude: number | null
          leader_name: string | null
          location: string | null
          longitude: number | null
          name: string | null
          pastor_bio: string | null
          pastor_image_url: string | null
          pastor_name: string | null
          slug: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_pilot?: boolean | null
          latitude?: number | null
          leader_name?: string | null
          location?: string | null
          longitude?: number | null
          name?: string | null
          pastor_bio?: string | null
          pastor_image_url?: string | null
          pastor_name?: string | null
          slug?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_pilot?: boolean | null
          latitude?: number | null
          leader_name?: string | null
          location?: string | null
          longitude?: number | null
          name?: string | null
          pastor_bio?: string | null
          pastor_image_url?: string | null
          pastor_name?: string | null
          slug?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          avatar_url: string | null
          branch_id: string | null
          full_name: string | null
          id: string | null
        }
        Insert: {
          avatar_url?: string | null
          branch_id?: string | null
          full_name?: string | null
          id?: string | null
        }
        Update: {
          avatar_url?: string | null
          branch_id?: string | null
          full_name?: string | null
          id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches_public"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      create_notification_for_all_users: {
        Args: {
          _link?: string
          _message: string
          _title: string
          _type?: string
        }
        Returns: undefined
      }
      get_event_rsvp_count: { Args: { event_uuid: string }; Returns: number }
      get_public_profile: {
        Args: { profile_id: string }
        Returns: {
          avatar_url: string
          full_name: string
          id: string
        }[]
      }
      get_user_community_ids: { Args: { _user_id: string }; Returns: string[] }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_resource_view: {
        Args: { resource_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "branch_admin"
        | "leader"
        | "member"
        | "camp_coordinator"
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
      app_role: [
        "admin",
        "branch_admin",
        "leader",
        "member",
        "camp_coordinator",
      ],
    },
  },
} as const
