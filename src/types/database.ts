/**
 * Supabase `public` schema types — keep in sync with `supabase/migrations/*.sql`.
 * Regenerate with `supabase gen types typescript --linked` when schema changes.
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
    Tables: {
      embedded_mixes: {
        Row: {
          id: string;
          title: string;
          dj_name: string | null;
          mix_url: string;
          platform: string | null;
          artwork_url: string | null;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          dj_name?: string | null;
          mix_url: string;
          platform?: string | null;
          artwork_url?: string | null;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          dj_name?: string | null;
          mix_url?: string;
          platform?: string | null;
          artwork_url?: string | null;
          published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      dj_mixes: {
        Row: {
          id: string;
          dj_name: string;
          email: string;
          city: string | null;
          instagram: string | null;
          mix_title: string;
          mix_link: string | null;
          platform: string | null;
          notes: string | null;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          dj_name: string;
          email: string;
          city?: string | null;
          instagram?: string | null;
          mix_title: string;
          mix_link?: string | null;
          platform?: string | null;
          notes?: string | null;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          dj_name?: string;
          email?: string;
          city?: string | null;
          instagram?: string | null;
          mix_title?: string;
          mix_link?: string | null;
          platform?: string | null;
          notes?: string | null;
          status?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      emails: {
        Row: {
          id: string;
          name: string;
          email: string;
          role: string;
          source: string | null;
          phone: string | null;
          sms_opt_in: boolean;
          city: string | null;
          interests: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          role: string;
          source?: string | null;
          phone?: string | null;
          sms_opt_in?: boolean;
          city?: string | null;
          interests?: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          role?: string;
          source?: string | null;
          phone?: string | null;
          sms_opt_in?: boolean;
          city?: string | null;
          interests?: string[];
          created_at?: string;
        };
        Relationships: [];
      };
      events: {
        Row: {
          id: string;
          title: string;
          event_date: string;
          location: string;
          description: string | null;
          rsvp_link: string | null;
          flyer_image_url: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          event_date: string;
          location: string;
          description?: string | null;
          rsvp_link?: string | null;
          flyer_image_url?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          event_date?: string;
          location?: string;
          description?: string | null;
          rsvp_link?: string | null;
          flyer_image_url?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      photos: {
        Row: {
          id: string;
          title: string;
          caption: string | null;
          link_url: string | null;
          media_urls: Json;
          published: boolean;
          event_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          caption?: string | null;
          link_url?: string | null;
          media_urls: Json;
          published?: boolean;
          event_date?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          caption?: string | null;
          link_url?: string | null;
          media_urls?: Json;
          published?: boolean;
          event_date?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      videos: {
        Row: {
          id: string;
          title: string;
          video_url: string;
          thumbnail_url: string | null;
          category: string | null;
          published: boolean;
          event_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          video_url: string;
          thumbnail_url?: string | null;
          category?: string | null;
          published?: boolean;
          event_date?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          video_url?: string;
          thumbnail_url?: string | null;
          category?: string | null;
          published?: boolean;
          event_date?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          price_cents: number;
          currency: string;
          image_urls: Json;
          active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description?: string | null;
          price_cents: number;
          currency?: string;
          image_urls?: Json;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          description?: string | null;
          price_cents?: number;
          currency?: string;
          image_urls?: Json;
          active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          label: string;
          sku: string | null;
          stock_quantity: number | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          label: string;
          sku?: string | null;
          stock_quantity?: number | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          label?: string;
          sku?: string | null;
          stock_quantity?: number | null;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      page_views: {
        Row: {
          id: string;
          path: string;
          referrer: string | null;
          visitor_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          path: string;
          referrer?: string | null;
          visitor_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          path?: string;
          referrer?: string | null;
          visitor_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          stripe_session_id: string;
          stripe_payment_intent_id: string | null;
          customer_email: string | null;
          customer_name: string | null;
          fulfillment_method: string;
          shipping_address: Json | null;
          items: Json;
          amount_subtotal: number;
          amount_shipping: number;
          amount_total: number;
          currency: string;
          status: string;
          oversold: boolean;
          created_at: string;
          fulfilled_at: string | null;
        };
        Insert: {
          id?: string;
          stripe_session_id: string;
          stripe_payment_intent_id?: string | null;
          customer_email?: string | null;
          customer_name?: string | null;
          fulfillment_method?: string;
          shipping_address?: Json | null;
          items?: Json;
          amount_subtotal?: number;
          amount_shipping?: number;
          amount_total?: number;
          currency?: string;
          status?: string;
          oversold?: boolean;
          created_at?: string;
          fulfilled_at?: string | null;
        };
        Update: {
          id?: string;
          stripe_session_id?: string;
          stripe_payment_intent_id?: string | null;
          customer_email?: string | null;
          customer_name?: string | null;
          fulfillment_method?: string;
          shipping_address?: Json | null;
          items?: Json;
          amount_subtotal?: number;
          amount_shipping?: number;
          amount_total?: number;
          currency?: string;
          status?: string;
          oversold?: boolean;
          created_at?: string;
          fulfilled_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}

export type PublicTable = keyof Database["public"]["Tables"];

export type TableRow<Name extends PublicTable> =
  Database["public"]["Tables"][Name]["Row"];

export type TableInsert<Name extends PublicTable> =
  Database["public"]["Tables"][Name]["Insert"];

export type TableUpdate<Name extends PublicTable> =
  Database["public"]["Tables"][Name]["Update"];
