'use client'

import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createSupabaseClient } from '@/lib/supabase'

interface RouteGuardProps {
  children: React.ReactNode
  requireAuth?: boolean
  requireConsent?: boolean
  redirectTo?: string
}

export default function RouteGuard({ 
  children, 
  requireAuth = false, 
  requireConsent = false,
  redirectTo = '/auth/login'
}: RouteGuardProps) {
  const { user, session, loading } = useAuth()
  const router = useRouter()
  const [isChecking, setIsChecking] = useState(true)
  const [userData, setUserData] = useState<any>(null)
  const supabase = createSupabaseClient()

  useEffect(() => {
    if (loading) return

    if (requireAuth && !session) {
      console.log('No session, redirecting to login')
      router.push(redirectTo)
      return
    }

    if (requireConsent && user) {
      // Check user data for consent
      supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()
        .then(({ data }) => {
          if (data) {
            setUserData(data)
            if (!data.consent_given) {
              console.log('No consent, redirecting to consent page')
              router.push('/consent')
              return
            }
          }
          setIsChecking(false)
        })
        .catch(() => {
          setIsChecking(false)
        })
    } else {
      setIsChecking(false)
    }
  }, [user, session, loading, requireAuth, requireConsent, redirectTo, router, supabase])

  if (loading || isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return <>{children}</>
}
