/**
 * Supabase database TypeScript definitions matching
 * `supabase/migrations/0001_initial_schema.sql`.
 *
 * Replace with generated types after linking your project:
 *   npx supabase gen types typescript --project-id <id> --schema public > src/types/database.types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          company_name: string | null;
          role: "user" | "admin";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          company_name?: string | null;
          role?: "user" | "admin";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          company_name?: string | null;
          role?: "user" | "admin";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      vps_plans: {
        Row: {
          id: string;
          slug: string;
          name: string;
          category: "shared" | "dedicated";
          cpu_model: string;
          vcpu: number;
          ram_gb: number;
          storage_gb: number;
          bandwidth_tb: number;
          port_speed_gbps: number;
          price_monthly_usd: number;
          price_hourly_usd: number;
          description: string;
          features: string[];
          badge: string | null;
          is_popular: boolean;
          is_active: boolean;
          sort_order: number;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          category?: "shared" | "dedicated";
          cpu_model?: string;
          vcpu: number;
          ram_gb: number;
          storage_gb: number;
          bandwidth_tb: number;
          port_speed_gbps?: number;
          price_monthly_usd: number;
          price_hourly_usd: number;
          description?: string;
          features?: string[];
          badge?: string | null;
          is_popular?: boolean;
          is_active?: boolean;
          sort_order?: number;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          category?: "shared" | "dedicated";
          cpu_model?: string;
          vcpu?: number;
          ram_gb?: number;
          storage_gb?: number;
          bandwidth_tb?: number;
          port_speed_gbps?: number;
          price_monthly_usd?: number;
          price_hourly_usd?: number;
          description?: string;
          features?: string[];
          badge?: string | null;
          is_popular?: boolean;
          is_active?: boolean;
          sort_order?: number;
        };
        Relationships: [];
      };
      regions: {
        Row: {
          id: string;
          code: string;
          name: string;
          country: string;
          city: string;
          region_group: "asia" | "europe" | "north-america";
          tier: "Tier III" | "Tier IV";
          status: "live" | "coming_soon";
          latency_ms: number;
          uptime_sla: string;
          network_speed: string;
          facilities: string;
        };
        Insert: {
          id?: string;
          code: string;
          name: string;
          country: string;
          city: string;
          region_group?: "asia" | "europe" | "north-america";
          tier: "Tier III" | "Tier IV";
          status?: "live" | "coming_soon";
          latency_ms?: number;
          uptime_sla?: string;
          network_speed?: string;
          facilities?: string;
        };
        Update: {
          id?: string;
          code?: string;
          name?: string;
          country?: string;
          city?: string;
          region_group?: "asia" | "europe" | "north-america";
          tier?: "Tier III" | "Tier IV";
          status?: "live" | "coming_soon";
          latency_ms?: number;
          uptime_sla?: string;
          network_speed?: string;
          facilities?: string;
        };
        Relationships: [];
      };
      os_images: {
        Row: {
          id: string;
          slug: string;
          name: string;
          version: string;
          category: string;
          architecture: string;
          tagline: string;
          is_active: boolean;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          version: string;
          category: string;
          architecture?: string;
          tagline?: string;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          version?: string;
          category?: string;
          architecture?: string;
          tagline?: string;
          is_active?: boolean;
        };
        Relationships: [];
      };
      ssh_keys: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          public_key: string;
          fingerprint: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          public_key: string;
          fingerprint: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          public_key?: string;
          fingerprint?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "ssh_keys_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      vps_instances: {
        Row: {
          id: string;
          user_id: string;
          plan_id: string | null;
          region_id: string;
          os_image_id: string;
          hostname: string;
          custom_ram_gb: number | null;
          custom_vcpu: number | null;
          custom_storage_gb: number | null;
          monthly_price_usd: number;
          status: "provisioning" | "running" | "stopped" | "terminated";
          ip_address: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan_id?: string | null;
          region_id: string;
          os_image_id: string;
          hostname: string;
          custom_ram_gb?: number | null;
          custom_vcpu?: number | null;
          custom_storage_gb?: number | null;
          monthly_price_usd: number;
          status?: "provisioning" | "running" | "stopped" | "terminated";
          ip_address?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          plan_id?: string | null;
          region_id?: string;
          os_image_id?: string;
          hostname?: string;
          custom_ram_gb?: number | null;
          custom_vcpu?: number | null;
          custom_storage_gb?: number | null;
          monthly_price_usd?: number;
          status?: "provisioning" | "running" | "stopped" | "terminated";
          ip_address?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vps_instances_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "vps_instances_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "vps_plans";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "vps_instances_region_id_fkey";
            columns: ["region_id"];
            isOneToOne: false;
            referencedRelation: "regions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "vps_instances_os_image_id_fkey";
            columns: ["os_image_id"];
            isOneToOne: false;
            referencedRelation: "os_images";
            referencedColumns: ["id"];
          },
        ];
      };
      invoices: {
        Row: {
          id: string;
          user_id: string;
          instance_id: string | null;
          amount_usd: number;
          status: "paid" | "pending" | "failed";
          billing_period_start: string;
          billing_period_end: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          instance_id?: string | null;
          amount_usd: number;
          status?: "paid" | "pending" | "failed";
          billing_period_start: string;
          billing_period_end: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          instance_id?: string | null;
          amount_usd?: number;
          status?: "paid" | "pending" | "failed";
          billing_period_start?: string;
          billing_period_end?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "invoices_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invoices_instance_id_fkey";
            columns: ["instance_id"];
            isOneToOne: false;
            referencedRelation: "vps_instances";
            referencedColumns: ["id"];
          },
        ];
      };
      server_requests: {
        Row: {
          id: string;
          reference_code: string;
          full_name: string;
          email: string;
          phone: string | null;
          company: string | null;
          plan_id: string | null;
          region_id: string | null;
          os_image_id: string | null;
          custom_ram_gb: number | null;
          custom_vcpu: number | null;
          custom_storage_gb: number | null;
          billing_cycle: "monthly" | "annual";
          estimated_price_usd: number;
          notes: string | null;
          status: "new" | "contacted" | "quoted" | "provisioned" | "closed";
          internal_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          reference_code: string;
          full_name: string;
          email: string;
          phone?: string | null;
          company?: string | null;
          plan_id?: string | null;
          region_id?: string | null;
          os_image_id?: string | null;
          custom_ram_gb?: number | null;
          custom_vcpu?: number | null;
          custom_storage_gb?: number | null;
          billing_cycle?: "monthly" | "annual";
          estimated_price_usd: number;
          notes?: string | null;
          status?: "new" | "contacted" | "quoted" | "provisioned" | "closed";
          internal_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          reference_code?: string;
          full_name?: string;
          email?: string;
          phone?: string | null;
          company?: string | null;
          plan_id?: string | null;
          region_id?: string | null;
          os_image_id?: string | null;
          custom_ram_gb?: number | null;
          custom_vcpu?: number | null;
          custom_storage_gb?: number | null;
          billing_cycle?: "monthly" | "annual";
          estimated_price_usd?: number;
          notes?: string | null;
          status?: "new" | "contacted" | "quoted" | "provisioned" | "closed";
          internal_notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "server_requests_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "vps_plans";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "server_requests_region_id_fkey";
            columns: ["region_id"];
            isOneToOne: false;
            referencedRelation: "regions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "server_requests_os_image_id_fkey";
            columns: ["os_image_id"];
            isOneToOne: false;
            referencedRelation: "os_images";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
