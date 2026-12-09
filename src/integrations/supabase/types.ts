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
      audio_tracks: {
        Row: {
          id: string
          language: string
          server_id: string
          track_index: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          language: string
          server_id: string
          track_index?: number
        }
        Update: {
          id?: string
          language?: string
          server_id?: string
          track_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "audio_tracks_server_id_fkey"
            columns: ["server_id"]
            isOneToOne: false
            referencedRelation: "streaming_servers"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
        }
        Update: {
          id?: string
          name?: string
        }
        Relationships: []
      }
      episodes: {
        Row: {
          id: string
          number: number
          overview: string
          runtime: number
          season_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          number: number
          overview?: string
          runtime?: number
          season_id: string
          title: string
        }
        Update: {
          id?: string
          number?: number
          overview?: string
          runtime?: number
          season_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "episodes_season_id_fkey"
            columns: ["season_id"]
            isOneToOne: false
            referencedRelation: "seasons"
            referencedColumns: ["id"]
          },
        ]
      }
      movies: {
        Row: {
          backdrop: string
          cast_members: string[]
          created_at: string
          director: string
          featured: boolean
          genres: string[]
          id: string
          kind: string
          language: string
          overview: string
          poster: string
          rating: number
          release_date: string | null
          runtime: number
          title: string
          tmdb_id: number | null
          trailer: string | null
          trending: boolean
          year: number
        }
        ComputedFields: never
        Insert: {
          backdrop?: string
          cast_members?: string[]
          created_at?: string
          director?: string
          featured?: boolean
          genres?: string[]
          id?: string
          kind?: string
          language?: string
          overview?: string
          poster?: string
          rating?: number
          release_date?: string | null
          runtime?: number
          title: string
          tmdb_id?: number | null
          trailer?: string | null
          trending?: boolean
          year?: number
        }
        Update: {
          backdrop?: string
          cast_members?: string[]
          created_at?: string
          director?: string
          featured?: boolean
          genres?: string[]
          id?: string
          kind?: string
          language?: string
          overview?: string
          poster?: string
          rating?: number
          release_date?: string | null
          runtime?: number
          title?: string
          tmdb_id?: number | null
          trailer?: string | null
          trending?: boolean
          year?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
        }
        Relationships: []
      }
      seasons: {
        Row: {
          id: string
          movie_id: string
          number: number
          title: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          movie_id: string
          number: number
          title?: string
        }
        Update: {
          id?: string
          movie_id?: string
          number?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "seasons_movie_id_fkey"
            columns: ["movie_id"]
            isOneToOne: false
            referencedRelation: "movies"
            referencedColumns: ["id"]
          },
        ]
      }
      streaming_servers: {
        Row: {
          created_at: string
          episode_id: string | null
          format: string
          id: string
          language: string
          movie_id: string
          name: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          episode_id?: string | null
          format?: string
          id?: string
          language?: string
          movie_id: string
          name?: string
          url: string
        }
        Update: {
          created_at?: string
          episode_id?: string | null
          format?: string
          id?: string
          language?: string
          movie_id?: string
          name?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "streaming_servers_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "streaming_servers_movie_id_fkey"
            columns: ["movie_id"]
            isOneToOne: false
            referencedRelation: "movies"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          admin_note: string | null
          amount: number
          approved_at: string | null
          bank: string
          created_at: string
          currency: string
          email: string
          expires_at: string | null
          id: string
          plan: string
          reference: string
          slip_path: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount: number
          approved_at?: string | null
          bank: string
          created_at?: string
          currency: string
          email?: string
          expires_at?: string | null
          id?: string
          plan: string
          reference?: string
          slip_path: string
          status?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          amount?: number
          approved_at?: string | null
          bank?: string
          created_at?: string
          currency?: string
          email?: string
          expires_at?: string | null
          id?: string
          plan?: string
          reference?: string
          slip_path?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      subtitles: {
        Row: {
          id: string
          label: string
          language: string
          server_id: string
          url: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          label: string
          language: string
          server_id: string
          url: string
        }
        Update: {
          id?: string
          label?: string
          language?: string
          server_id?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "subtitles_server_id_fkey"
            columns: ["server_id"]
            isOneToOne: false
            referencedRelation: "streaming_servers"
            referencedColumns: ["id"]
          },
        ]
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
      watch_history: {
        Row: {
          duration: number
          episode: number | null
          episode_id: string | null
          id: string
          movie_id: string
          position: number
          season: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          duration?: number
          episode?: number | null
          episode_id?: string | null
          id?: string
          movie_id: string
          position?: number
          season?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          duration?: number
          episode?: number | null
          episode_id?: string | null
          id?: string
          movie_id?: string
          position?: number
          season?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watch_history_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "watch_history_movie_id_fkey"
            columns: ["movie_id"]
            isOneToOne: false
            referencedRelation: "movies"
            referencedColumns: ["id"]
          },
        ]
      }
      watchlists: {
        Row: {
          created_at: string
          movie_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          movie_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          movie_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "watchlists_movie_id_fkey"
            columns: ["movie_id"]
            isOneToOne: false
            referencedRelation: "movies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
