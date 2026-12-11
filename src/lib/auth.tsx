import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, memberEmail } from './supabase'
import type { L10n } from './types'

export interface AdminProfile { user_id: string; member_id: string; full_name: string; title: L10n }

interface AuthState {
  session: Session | null
  admin: AdminProfile | null
  loading: boolean
  signIn: (memberId: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const Ctx = createContext<AuthState>(null as unknown as AuthState)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [admin, setAdmin] = useState<AdminProfile | null>(null)
  const [loading, setLoading] = useState(true)

  async function loadProfile(s: Session | null) {
    if (!s) { setAdmin(null); return }
    const { data } = await supabase.from('admins').select('*').eq('user_id', s.user.id).maybeSingle()
    setAdmin((data as AdminProfile) || null)
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      await loadProfile(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'SIGNED_OUT') setAdmin(null)
      else if (event === 'SIGNED_IN' || event === 'USER_UPDATED') setTimeout(() => loadProfile(s), 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const signIn = async (memberId: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: memberEmail(memberId), password })
    if (error) throw error
    const { data: prof } = await supabase.from('admins').select('*').eq('user_id', data.user.id).maybeSingle()
    if (!prof) {
      await supabase.auth.signOut()
      throw new Error('not_admin')
    }
    setSession(data.session)
    setAdmin(prof as AdminProfile)
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setAdmin(null)
    setSession(null)
  }

  return <Ctx.Provider value={{ session, admin, loading, signIn, signOut }}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
