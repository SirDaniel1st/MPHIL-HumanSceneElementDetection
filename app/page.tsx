'use client'

import { useAuth } from '@/lib/auth-context'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createSupabaseClient } from '@/lib/supabase'
import { ArrowRight, Users, FileText, BarChart3 } from 'lucide-react'

export default function HomePage() {
  const { user, session, loading } = useAuth()
  const [userData, setUserData] = useState<any>(null)
  const [userLoading, setUserLoading] = useState(false)
  const router = useRouter()
  const supabase = createSupabaseClient()

  useEffect(() => {
    if (loading) return

    if (session && user) {
      setUserLoading(true)
      // Check if user exists in our database
      supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()
        .then(({ data, error }) => {
          if (data) {
            setUserData(data)
            if (!data.consent_given) {
              router.push('/consent')
            } else {
              router.push('/dashboard')
            }
          } else if (error?.code === 'PGRST116') {
            // User doesn't exist, redirect to consent to create them
            router.push('/consent')
          }
        })
        .finally(() => {
          setUserLoading(false)
        })
    }
  }, [session, user, loading, router, supabase])

  if (loading || userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            MPHIL Research DR
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            A comprehensive platform for Named Entity Recognition annotation and research data collection. 
            Create projects, annotate texts, and gather structured questionnaire responses.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/auth/login" className="btn btn-primary text-lg px-8 py-3">
              Get Started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link href="/auth/signup" className="btn btn-outline text-lg px-8 py-3">
              Sign Up
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="card text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold mb-3">User Management</h3>
            <p className="text-gray-600">
              Secure authentication with consent management and user role assignment.
            </p>
          </div>

          <div className="card text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Text Annotation</h3>
            <p className="text-gray-600">
              Interactive text highlighting with custom labels and structured annotation workflow.
            </p>
          </div>

          <div className="card text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Data Collection</h3>
            <p className="text-gray-600">
              Comprehensive questionnaire system with multi-part structured data collection.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-center mb-8">How It Works</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">For Researchers</h3>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">1</span>
                  Create research projects with custom labels and questionnaires
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">2</span>
                  Upload text corpora and assign to participants
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">3</span>
                  Generate shareable project links for data collection
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">4</span>
                  Export annotations and questionnaire responses
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">For Participants</h3>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">1</span>
                  Access projects via shared links
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">2</span>
                  Provide consent and complete registration
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">3</span>
                  Annotate texts with custom labels
                </li>
                <li className="flex items-start">
                  <span className="w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">4</span>
                  Complete structured questionnaires
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}