'use client'

import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { useEffect, useState } from 'react'
import { createSupabaseClient, Project, Text } from '@/lib/supabase'
import { toast } from 'react-hot-toast'
import { ArrowLeft, FileText, Users, CheckCircle } from 'lucide-react'

export default function ProjectAccessPage() {
  const params = useParams()
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const supabase = createSupabaseClient()
  
  const [project, setProject] = useState<Project | null>(null)
  const [texts, setTexts] = useState<Text[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login')
        return
      }
      fetchProject()
    }
  }, [user, authLoading, params.link])

  const fetchProject = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('public_link', params.link)
        .single()

      if (error || !data) {
        toast.error('Project not found or link is invalid')
        router.push('/dashboard')
        return
      }

      setProject(data)

      // Fetch texts for this project
      const { data: textsData, error: textsError } = await supabase
        .from('texts')
        .select('*')
        .eq('project_id', data.id)
        .order('created_at', { ascending: false })

      if (textsError) {
        console.error('Error fetching texts:', textsError)
      } else {
        setTexts(textsData || [])
      }
    } catch (error) {
      console.error('Error fetching project:', error)
      toast.error('Error loading project')
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!project) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center">
              <button
                onClick={() => router.push('/dashboard')}
                className="flex items-center text-primary-600 hover:text-primary-700 mr-6"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
                <p className="text-gray-600">{project.description}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Project Info */}
        <div className="card mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Project Information</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Annotation Labels</h3>
              <div className="flex flex-wrap gap-2">
                {project.labels.map((label, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-primary-100 text-primary-800 text-sm rounded-full"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Instructions</h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800">
                  <li>Select a text below to begin annotation</li>
                  <li>Highlight text segments and assign appropriate labels</li>
                  <li>Complete the questionnaire after annotation</li>
                  <li>Submit your responses when finished</li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        {/* Texts List */}
        <div className="card">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Available Texts</h2>
            <span className="text-sm text-gray-500">
              {texts.length} text{texts.length !== 1 ? 's' : ''} available
            </span>
          </div>

          {texts.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No texts available</h3>
              <p className="mt-1 text-sm text-gray-500">
                The project administrator hasn't uploaded any texts yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {texts.map((text, index) => (
                <div key={text.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <span className="text-sm font-medium text-gray-500 mr-4">
                          Text #{index + 1}
                        </span>
                        <span className="text-xs text-gray-400">
                          {text.content.length} characters
                        </span>
                      </div>
                      <p className="text-gray-900 line-clamp-3 mb-3">
                        {text.content}
                      </p>
                      <div className="flex items-center text-xs text-gray-500">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Ready for annotation
                      </div>
                    </div>
                    <div className="ml-4">
                      <button
                        onClick={() => router.push(`/annotate/${text.id}`)}
                        className="btn btn-primary"
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        Annotate
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
