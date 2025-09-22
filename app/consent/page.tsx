'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { createSupabaseClient } from '@/lib/supabase'
import { Check, X } from 'lucide-react'

export default function ConsentPage() {
  const [consent, setConsent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [userData, setUserData] = useState<any>(null)
  const [userLoading, setUserLoading] = useState(true)
  const { user, session } = useAuth()
  const router = useRouter()
  const supabase = createSupabaseClient()

  useEffect(() => {
    if (!user || !session) {
      router.push('/auth/login')
      return
    }

    const fetchOrCreateUser = async () => {
      try {
        // Check if user exists in our database
        const { data: existingUser, error: fetchError } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single()

        if (existingUser) {
          setUserData(existingUser)
        } else if (fetchError?.code === 'PGRST116') {
          // User doesn't exist, create them
          const { data: newUser, error: createError } = await supabase
            .from('users')
            .insert({
              id: user.id,
              email: user.email!,
              name: user.user_metadata?.full_name || user.email!,
              consent_given: false,
              is_admin: false
            } as Record<string, any>)
            .select()
            .single()

          if (createError) {
            console.error('Error creating user:', createError)
          } else if (newUser) {
            setUserData(newUser)
          }
        } else {
          console.error('Error fetching user:', fetchError)
        }
      } catch (error) {
        console.error('Error in fetchOrCreateUser:', error)
      } finally {
        setUserLoading(false)
      }
    }

    fetchOrCreateUser()
  }, [user, session, router, supabase])

  const handleConsent = async (accepted: boolean) => {
    if (!userData) return

    setLoading(true)
    try {
      const { error } = await supabase
        .from('users')
        .update({ consent_given: accepted } as Record<string, any>)
        .eq('id', userData.id)

      if (error) {
        console.error('Error updating consent:', error)
        return
      }

      if (accepted) {
        router.push('/dashboard')
      } else {
        router.push('/')
      }
    } catch (error) {
      console.error('Error updating consent:', error)
    } finally {
      setLoading(false)
    }
  }

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white flex items-center justify-center py-12 px-4">
      <div className="max-w-4xl w-full">
        <div className="card">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Research Consent Form
            </h1>
            <p className="text-lg text-gray-600">
              Please read the following information carefully before participating in this research study.
            </p>
          </div>

          <div className="prose max-w-none mb-8 text-gray-700">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">CONSENT FORM FOR SURVEYS/QUESTIONNAIRES</h2>
            
            <p className="text-sm text-gray-600 mb-6">
              This study has been approved by the University Ethics Committee under Application Number CREC-SA.3186/03/2025
            </p>

            <div className="border-t border-b border-gray-300 py-4 my-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">TITLE OF RESEARCH:</h3>
              <p className="italic text-gray-700">
                Text-Driven 3D Scene Generation: Human-Centered Approaches for Extracting and Ranking Narrative Elements
              </p>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2 mt-4">INVESTIGATOR:</h3>
              <p className="text-gray-700">Daniel Rasheed</p>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mb-3">PURPOSE OF THE STUDY</h3>
            <p className="mb-6">
              This study involves completing a survey and questionnaire on how individuals perceive and prioritize textual elements in narrative passages for use in creating 3D virtual environments.
            </p>

            <h3 className="text-lg font-semibold text-gray-900 mb-3">ACTIVITY DESCRIPTION & DURATION</h3>
            <p className="mb-6">
              Participants will complete two online surveys, which will take approximately <strong>30–45 minutes in total</strong>.
            </p>
            <p className="mb-6">
              Participation is <strong>entirely voluntary</strong>, and participants may choose to withdraw at any point during the session.
            </p>

            <h3 className="text-lg font-semibold text-gray-900 mb-3">USE AND STORAGE OF DATA</h3>
            <ul className="list-disc list-inside mb-6 space-y-2">
              <li>The data collected will be used <strong>solely for academic research purposes within the scope of this project</strong>, including thesis preparation, academic publications, and conference presentations.</li>
              <li><strong>Data will be stored securely on password-protected institutional storage for up to 5 years</strong> following the completion of the study in accordance with <strong>UWI data management guidelines</strong>.</li>
              <li>After this period, all raw data will be <strong>permanently deleted</strong>.</li>
              <li><strong>There are no anticipated future uses of the data beyond this research project</strong>, and data will not be shared with third parties.</li>
            </ul>

            <h3 className="text-lg font-semibold text-gray-900 mb-3">CONFIDENTIALITY</h3>
            <p className="mb-6">
              All responses provided will be kept strictly confidential. When study findings are reported, <strong>no information will be disclosed that could directly or indirectly identify participants.</strong>
            </p>

            <h3 className="text-lg font-semibold text-gray-900 mb-3">VOLUNTARY PARTICIPATION AND CONSENT</h3>
            <p className="mb-4">By selecting "Yes" below, you confirm that:</p>
            <ul className="list-disc list-inside mb-6 space-y-2">
              <li>Participation in this survey is entirely voluntary.</li>
              <li>You understand the nature of the activity, the time commitment, and how your data will be used and stored.</li>
              <li>You can withdraw consent at any time without penalty.</li>
              <li>No legal rights are waived, nor are the University or the investigator released from liability for negligence or misconduct.</li>
            </ul>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                This study has been approved by the University Ethics Committee under Application Number <strong>CREC-SA.3186/03/2025</strong>.
              </p>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mb-3">CONTACT INFORMATION</h3>
            <p className="mb-6">
              For any questions or concerns prior to completing this survey, please contact Daniel Rasheed at <strong>daniel.rasheed@uwi.edu</strong>.
            </p>
          </div>

          <div className="border-t pt-6">
            <div className="flex items-center mb-6">
              <input
                type="checkbox"
                id="consent-checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label htmlFor="consent-checkbox" className="ml-3 text-sm text-gray-700">
                <strong>Yes,</strong> I consent to participate in the study.
              </label>
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={() => handleConsent(false)}
                disabled={loading}
                className="btn btn-outline px-8 py-3 text-lg flex items-center"
              >
                <X className="h-5 w-5 mr-2" />
                No, I do not consent
              </button>
              <button
                onClick={() => handleConsent(true)}
                disabled={!consent || loading}
                className="btn btn-primary px-8 py-3 text-lg flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check className="h-5 w-5 mr-2" />
                {loading ? 'Processing...' : 'Yes, I consent to participate'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}