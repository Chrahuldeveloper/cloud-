/**
 * Placeholder for generated Supabase database types.
 *
 * Replace this file by running the Supabase CLI type generator once your
 * database schema is deployed:
 *   npx supabase gen types typescript --project-id <your-project-id> --schema public > src/types/database.types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
