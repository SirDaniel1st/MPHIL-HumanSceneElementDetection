import { createClient } from '@supabase/supabase-js'

// Create a single instance to avoid multiple clients
let supabaseClient: ReturnType<typeof createClient> | null = null

// Client-side Supabase client
export const createSupabaseClient = () => {
  if (!supabaseClient) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey)
  }
  
  return supabaseClient
}

// Admin client with service role key
export const createSupabaseAdminClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}

// Database types
export interface User {
  id: string
  email: string
  name?: string
  consent_given: boolean
  created_at: string
}

export interface Project {
  id: string
  title: string
  description?: string
  labels: string[]
  questionnaire: QuestionnaireConfig
  public_link?: string
  created_by: string
  created_at: string
  is_public: boolean
}

export interface Text {
  id: string
  project_id: string
  content: string
  assigned_to?: string
  created_at: string
}

export interface TextWithProject extends Text {
  projects: Project
}

export interface Annotation {
  id: string
  text_id: string
  user_id: string
  labels: AnnotationLabel[]
  created_at: string
}

export interface Response {
  id: string
  annotation_id: string
  part1_elements: Part1Element[]
  part2_ranking: Part2Ranking[]
  part3_reflection: Part3Reflection
  created_at: string
}

export interface AnnotationLabel {
  start: number
  end: number
  label: string
}

export interface QuestionnaireConfig {
  part1: Part1Config[]
  part2: { ranking_required: number }
  part3: Part3Config[]
}

export interface Part1Config {
  id: string
  label: string
}

export interface Part1Element {
  category: string
  element: string
  description: string
  rating: number
}

export interface Part2Ranking {
  rank: number
  element: string
  reason: string
}

export interface Part3Config {
  id: string
  question: string
}

export interface Part3Reflection {
  challenges?: string
  cues?: string
  less_important?: string
  comments?: string
}
