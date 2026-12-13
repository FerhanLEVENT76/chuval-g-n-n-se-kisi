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
      admin_credentials: {
        Row: {
          id: boolean
          is_default: boolean
          password_hash: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          is_default?: boolean
          password_hash: string
        }
        Update: {
          id?: boolean
          is_default?: boolean
          password_hash?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          address_line: string
          city: string
          company_title: string | null
          created_at: string
          district: string
          email: string
          full_name: string
          id: string
          invoice_type: string
          neighborhood: string
          order_number: string
          payment_provider: string
          payment_reference: string
          phone: string
          price_try: number
          product_id: string
          product_name: string
          return_policy_accepted_at: string
          shipped_at: string | null
          status: string
          tax_number: string | null
          tax_office: string | null
          tckn: string | null
          tracking_number: string | null
        }
        ComputedFields: never
        Insert: {
          address_line: string
          city: string
          company_title?: string | null
          created_at?: string
          district: string
          email: string
          full_name: string
          id?: string
          invoice_type: string
          neighborhood: string
          order_number: string
          payment_provider: string
          payment_reference: string
          phone: string
          price_try: number
          product_id: string
          product_name: string
          return_policy_accepted_at: string
          shipped_at?: string | null
          status?: string
          tax_number?: string | null
          tax_office?: string | null
          tckn?: string | null
          tracking_number?: string | null
        }
        Update: {
          address_line?: string
          city?: string
          company_title?: string | null
          created_at?: string
          district?: string
          email?: string
          full_name?: string
          id?: string
          invoice_type?: string
          neighborhood?: string
          order_number?: string
          payment_provider?: string
          payment_reference?: string
          phone?: string
          price_try?: number
          product_id?: string
          product_name?: string
          return_policy_accepted_at?: string
          shipped_at?: string | null
          status?: string
          tax_number?: string | null
          tax_office?: string | null
          tckn?: string | null
          tracking_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          condition_note: string
          created_at: string
          dimensions: string
          id: string
          is_featured: boolean
          material_period: string
          name: string
          photos: string[]
          price_try: number
          publish_date: string
          sold_at: string | null
          status: string
          story: string
        }
        ComputedFields: never
        Insert: {
          condition_note: string
          created_at?: string
          dimensions: string
          id?: string
          is_featured?: boolean
          material_period: string
          name: string
          photos: string[]
          price_try: number
          publish_date: string
          sold_at?: string | null
          status?: string
          story: string
        }
        Update: {
          condition_note?: string
          created_at?: string
          dimensions?: string
          id?: string
          is_featured?: boolean
          material_period?: string
          name?: string
          photos?: string[]
          price_try?: number
          publish_date?: string
          sold_at?: string | null
          status?: string
          story?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          id: boolean
          whatsapp_number: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          whatsapp_number: string
        }
        Update: {
          id?: boolean
          whatsapp_number?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_drop_date: { Args: Record<PropertyKey, never>; Returns: string }
      place_order: {
        Args: {
          p_address_line: string
          p_city: string
          p_company_title: string
          p_district: string
          p_email: string
          p_full_name: string
          p_invoice_type: string
          p_neighborhood: string
          p_payment_provider: string
          p_payment_reference: string
          p_phone: string
          p_product_id: string
          p_tax_number: string
          p_tax_office: string
          p_tckn: string
        }
        Returns: {
          address_line: string
          city: string
          company_title: string | null
          created_at: string
          district: string
          email: string
          full_name: string
          id: string
          invoice_type: string
          neighborhood: string
          order_number: string
          payment_provider: string
          payment_reference: string
          phone: string
          price_try: number
          product_id: string
          product_name: string
          return_policy_accepted_at: string
          shipped_at: string | null
          status: string
          tax_number: string | null
          tax_office: string | null
          tckn: string | null
          tracking_number: string | null
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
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
