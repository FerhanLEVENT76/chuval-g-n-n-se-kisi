import type { Database } from "@/integrations/supabase/types";

export type Piece = Database["public"]["Tables"]["products"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
