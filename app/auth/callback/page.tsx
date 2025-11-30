'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function AuthCallback() {
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const handleAuthCallback = async () => {
      const { error } = await supabase.auth.getSession()
      
      if (!error) {
        router.push('/account')
      } else {
        router.push('/auth/signin')
      }
    }

    handleAuthCallback()
  }, [router, supabase])

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-neutral-100 flex items-center justify-center">
      <div className="text-center">
        <div className="h-12 w-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold mx-auto mb-4 animate-pulse">WP</div>
        <p className="text-neutral-600">Completing authentication...</p>
      </div>
    </div>
  )
}
