import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string
const key = import.meta.env.VITE_SUPABASE_KEY as string

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'odkb-auth' },
})

/** Admin accounts sign in with their member number; Auth stores them under a synthetic e-mail. */
export const memberEmail = (memberId: string) => `${memberId.trim()}@admin.odkk.local`
