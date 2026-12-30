import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? ''
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? ''

export const isSupabaseConfigured =
  supabaseUrl.length > 0 &&
  supabaseAnonKey.length > 0 &&
  !supabaseAnonKey.includes('PASTE_YOUR_SUPABASE')

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export function getSupabaseConfigError(): string {
  if (!supabaseUrl) {
    return 'Missing VITE_SUPABASE_URL in .env.local.'
  }
  if (!supabaseAnonKey || supabaseAnonKey.includes('PASTE_YOUR_SUPABASE')) {
    return 'Supabase key not configured yet. Please add your publishable key to VITE_SUPABASE_ANON_KEY in .env.local.'
  }
  return ''
}
