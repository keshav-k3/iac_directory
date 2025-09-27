export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          name: string
          avatar_url: string | null
          github_username: string | null
          role: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          avatar_url?: string | null
          github_username?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          avatar_url?: string | null
          github_username?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      snippets: {
        Row: {
          id: string
          title: string
          description: string
          code: string
          language: string
          iac_tool: string
          cloud_provider: string | null
          author_id: string
          source_url: string | null
          youtube_url: string | null
          mermaid_diagram: string | null
          difficulty_level: string
          view_count: number
          bookmark_count: number
          search_vector: unknown | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          code: string
          language: string
          iac_tool: string
          cloud_provider?: string | null
          author_id: string
          source_url?: string | null
          youtube_url?: string | null
          mermaid_diagram?: string | null
          difficulty_level?: string
          view_count?: number
          bookmark_count?: number
          search_vector?: unknown | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          code?: string
          language?: string
          iac_tool?: string
          cloud_provider?: string | null
          author_id?: string
          source_url?: string | null
          youtube_url?: string | null
          mermaid_diagram?: string | null
          difficulty_level?: string
          view_count?: number
          bookmark_count?: number
          search_vector?: unknown | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "snippets_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      tags: {
        Row: {
          id: string
          name: string
          slug: string
          usage_count: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          usage_count?: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          usage_count?: number
          created_at?: string
        }
        Relationships: []
      }
      snippet_tags: {
        Row: {
          snippet_id: string
          tag_id: string
          created_at: string
        }
        Insert: {
          snippet_id: string
          tag_id: string
          created_at?: string
        }
        Update: {
          snippet_id?: string
          tag_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "snippet_tags_snippet_id_fkey"
            columns: ["snippet_id"]
            isOneToOne: false
            referencedRelation: "snippets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "snippet_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          }
        ]
      }
      snippet_bookmarks: {
        Row: {
          id: string
          user_id: string
          snippet_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          snippet_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          snippet_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "snippet_bookmarks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "snippet_bookmarks_snippet_id_fkey"
            columns: ["snippet_id"]
            isOneToOne: false
            referencedRelation: "snippets"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}