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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          author_id: string | null
          author_name: string
          body: string
          category: string
          created_at: string
          id: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          author_name?: string
          body?: string
          category?: string
          created_at?: string
          id?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          author_id?: string | null
          author_name?: string
          body?: string
          category?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "announcements_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance: {
        Row: {
          event_date: string
          event_title: string
          marked_by: string | null
          member_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          event_date: string
          event_title: string
          marked_by?: string | null
          member_id: string
          status: string
        }
        Update: {
          event_date?: string
          event_title?: string
          marked_by?: string | null
          member_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_marked_by_fkey"
            columns: ["marked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bug_reports: {
        Row: {
          created_at: string
          details: string
          id: string
          page: string
          reporter_id: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string
          id?: string
          page?: string
          reporter_id?: string
          status?: string
          title: string
        }
        Update: {
          created_at?: string
          details?: string
          id?: string
          page?: string
          reporter_id?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "bug_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      duties: {
        Row: {
          assignee_id: string
          created_at: string
          created_by: string | null
          details: string
          due_date: string | null
          due_time: string | null
          id: string
          status: string
          title: string
          urgency: string
        }
        ComputedFields: never
        Insert: {
          assignee_id: string
          created_at?: string
          created_by?: string | null
          details?: string
          due_date?: string | null
          due_time?: string | null
          id?: string
          status?: string
          title: string
          urgency?: string
        }
        Update: {
          assignee_id?: string
          created_at?: string
          created_by?: string | null
          details?: string
          due_date?: string | null
          due_time?: string | null
          id?: string
          status?: string
          title?: string
          urgency?: string
        }
        Relationships: [
          {
            foreignKeyName: "duties_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duties_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      duty_attachments: {
        Row: {
          created_at: string
          created_by: string | null
          duty_id: string
          id: string
          kind: string
          label: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          duty_id: string
          id?: string
          kind?: string
          label: string
          url: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          duty_id?: string
          id?: string
          kind?: string
          label?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "duty_attachments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duty_attachments_duty_id_fkey"
            columns: ["duty_id"]
            isOneToOne: false
            referencedRelation: "duties"
            referencedColumns: ["id"]
          },
        ]
      }
      duty_events: {
        Row: {
          actor_id: string | null
          created_at: string
          duty_id: string
          from_user: string | null
          id: string
          reason: string
          to_user: string | null
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          duty_id: string
          from_user?: string | null
          id?: string
          reason: string
          to_user?: string | null
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          duty_id?: string
          from_user?: string | null
          id?: string
          reason?: string
          to_user?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "duty_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duty_events_duty_id_fkey"
            columns: ["duty_id"]
            isOneToOne: false
            referencedRelation: "duties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duty_events_from_user_fkey"
            columns: ["from_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "duty_events_to_user_fkey"
            columns: ["to_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      media_items: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          kind: string
          published: boolean
          thumbnail_url: string | null
          title: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind: string
          published?: boolean
          thumbnail_url?: string | null
          title: string
          url: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          published?: boolean
          thumbnail_url?: string | null
          title?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_items_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          created_at: string
          id: string
          replied_at: string | null
          replied_by_name: string | null
          reply: string | null
          sender_id: string
          status: string
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          replied_at?: string | null
          replied_by_name?: string | null
          reply?: string | null
          sender_id?: string
          status?: string
          topic?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          replied_at?: string | null
          replied_by_name?: string | null
          reply?: string | null
          sender_id?: string
          status?: string
          topic?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          grade: string
          id: string
          id_card_path: string
          is_contact: boolean
          is_external: boolean
          phone: string
          photo_path: string
          rank_title: string
          school_branch: string
          section: string
          show_on_board: boolean
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string
          full_name: string
          grade?: string
          id: string
          id_card_path?: string
          is_contact?: boolean
          is_external?: boolean
          phone?: string
          photo_path?: string
          rank_title?: string
          school_branch?: string
          section?: string
          show_on_board?: boolean
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          grade?: string
          id?: string
          id_card_path?: string
          is_contact?: boolean
          is_external?: boolean
          phone?: string
          photo_path?: string
          rank_title?: string
          school_branch?: string
          section?: string
          show_on_board?: boolean
          status?: string
        }
        Relationships: []
      }
      sessions: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          note: string
          session_date: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string
          session_date: string
          status?: string
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string
          session_date?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      site_content: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role?: string
          user_id: string
        }
        Update: {
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_board: {
        Row: {
          full_name: string | null
          rank_title: string | null
        }
        ComputedFields: never
        Insert: {
          full_name?: string | null
          rank_title?: string | null
        }
        Update: {
          full_name?: string | null
          rank_title?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_set_contact: {
        Args: { featured: boolean; target: string }
        Returns: undefined
      }
      admin_update_profile: {
        Args: {
          new_rank: string
          new_role: string
          new_show_on_board: boolean
          new_status: string
          target: string
        }
        Returns: undefined
      }
      app_role: { Args: Record<PropertyKey, never>; Returns: string }
      duty_handover_candidates: {
        Args: Record<PropertyKey, never>
        Returns: {
          full_name: string
          id: string
        }[]
      }
      hand_over_duty: {
        Args: { duty: string; new_assignee: string; reason_text: string }
        Returns: undefined
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_public_photo: { Args: { path: string }; Returns: boolean }
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      public_contacts: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          full_name: string
          id: string
          phone: string
          photo_path: string
          rank_title: string
        }[]
      }
      reply_to_message: {
        Args: { message: string; reply_text: string }
        Returns: undefined
      }
      set_duty_status: {
        Args: { duty: string; new_status: string }
        Returns: undefined
      }
      set_own_documents: {
        Args: { new_id_card_path: string; new_photo_path: string }
        Returns: undefined
      }
      staff_profiles: { Args: Record<PropertyKey, never>; Returns: Json }
      update_own_profile: {
        Args: { new_full_name: string; new_grade: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
