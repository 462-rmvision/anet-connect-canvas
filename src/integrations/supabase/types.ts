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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          created_at: string
          entity: string
          entity_id: string
          id: string
          summary: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          entity: string
          entity_id?: string
          id?: string
          summary?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          entity?: string
          entity_id?: string
          id?: string
          summary?: string
          user_id?: string | null
        }
        Relationships: []
      }
      banners: {
        Row: {
          active: boolean
          created_at: string
          cta_label: string
          id: string
          image_url: string
          link_url: string
          sort_order: number
          subtitle: string
          title: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          cta_label?: string
          id?: string
          image_url?: string
          link_url?: string
          sort_order?: number
          subtitle?: string
          title: string
        }
        Update: {
          active?: boolean
          created_at?: string
          cta_label?: string
          id?: string
          image_url?: string
          link_url?: string
          sort_order?: number
          subtitle?: string
          title?: string
        }
        Relationships: []
      }
      instagram_posts: {
        Row: {
          active: boolean
          caption: string
          created_at: string
          id: string
          image_url: string
          post_url: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          caption?: string
          created_at?: string
          id?: string
          image_url?: string
          post_url: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          caption?: string
          created_at?: string
          id?: string
          image_url?: string
          post_url?: string
          sort_order?: number
        }
        Relationships: []
      }
      invitations: {
        Row: {
          created_at: string
          email: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          used_at?: string | null
        }
        Relationships: []
      }
      notices: {
        Row: {
          active: boolean
          body: string
          created_at: string
          id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          body?: string
          created_at?: string
          id?: string
          title: string
        }
        Update: {
          active?: boolean
          body?: string
          created_at?: string
          id?: string
          title?: string
        }
        Relationships: []
      }
      plan_categories: {
        Row: {
          active: boolean
          created_at: string
          description: string
          id: string
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      plans: {
        Row: {
          active: boolean
          benefits: string[]
          category_id: string
          conditions: string
          created_at: string
          equipment: string
          featured: boolean
          id: string
          name: string
          price_cents: number
          sort_order: number
          speed_unit: string
          speed_value: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          benefits?: string[]
          category_id: string
          conditions?: string
          created_at?: string
          equipment?: string
          featured?: boolean
          id?: string
          name: string
          price_cents: number
          sort_order?: number
          speed_unit?: string
          speed_value: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          benefits?: string[]
          category_id?: string
          conditions?: string
          created_at?: string
          equipment?: string
          featured?: boolean
          id?: string
          name?: string
          price_cents?: number
          sort_order?: number
          speed_unit?: string
          speed_value?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "plans_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "plan_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      requests: {
        Row: {
          cep: string
          city: string
          company: string
          complement: string
          consent_at: string
          cpf: string
          created_at: string
          email: string
          full_name: string
          id: string
          internal_notes: string
          kind: Database["public"]["Enums"]["request_kind"]
          message: string
          neighborhood: string
          number: string
          phone: string
          plan_id: string | null
          plan_name: string
          protocol: string
          status: Database["public"]["Enums"]["request_status"]
          street: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cep?: string
          city?: string
          company?: string
          complement?: string
          consent_at?: string
          cpf?: string
          created_at?: string
          email?: string
          full_name: string
          id?: string
          internal_notes?: string
          kind: Database["public"]["Enums"]["request_kind"]
          message?: string
          neighborhood?: string
          number?: string
          phone: string
          plan_id?: string | null
          plan_name?: string
          protocol?: string
          status?: Database["public"]["Enums"]["request_status"]
          street?: string
          updated_at?: string
        }
        Update: {
          cep?: string
          city?: string
          company?: string
          complement?: string
          consent_at?: string
          cpf?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          internal_notes?: string
          kind?: Database["public"]["Enums"]["request_kind"]
          message?: string
          neighborhood?: string
          number?: string
          phone?: string
          plan_id?: string | null
          plan_name?: string
          protocol?: string
          status?: Database["public"]["Enums"]["request_status"]
          street?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "requests_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      tickets: {
        Row: {
          category: string
          consent_at: string
          created_at: string
          description: string
          email: string
          id: string
          internal_notes: string
          name: string
          phone: string
          protocol: string
          responded_at: string | null
          response: string
          status: Database["public"]["Enums"]["ticket_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          consent_at?: string
          created_at?: string
          description: string
          email?: string
          id?: string
          internal_notes?: string
          name: string
          phone: string
          protocol?: string
          responded_at?: string | null
          response?: string
          status?: Database["public"]["Enums"]["ticket_status"]
          updated_at?: string
        }
        Update: {
          category?: string
          consent_at?: string
          created_at?: string
          description?: string
          email?: string
          id?: string
          internal_notes?: string
          name?: string
          phone?: string
          protocol?: string
          responded_at?: string | null
          response?: string
          status?: Database["public"]["Enums"]["ticket_status"]
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          email: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      next_protocol: { Args: { prefix: string }; Returns: string }
    }
    Enums: {
      app_role: "admin" | "comercial" | "suporte"
      request_kind: "cobertura" | "contratacao" | "empresarial"
      request_status:
        | "recebida"
        | "em_analise"
        | "em_contato"
        | "aprovada"
        | "instalacao_agendada"
        | "concluida"
        | "cancelada"
      ticket_status: "aberto" | "em_atendimento" | "respondido" | "encerrado"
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
      app_role: ["admin", "comercial", "suporte"],
      request_kind: ["cobertura", "contratacao", "empresarial"],
      request_status: [
        "recebida",
        "em_analise",
        "em_contato",
        "aprovada",
        "instalacao_agendada",
        "concluida",
        "cancelada",
      ],
      ticket_status: ["aberto", "em_atendimento", "respondido", "encerrado"],
    },
  },
} as const
