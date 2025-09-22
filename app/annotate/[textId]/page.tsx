'use client'

import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { useEffect, useState } from 'react'
import { createSupabaseClient, Text, TextWithProject, Project, AnnotationLabel } from '@/lib/supabase'
import { toast } from 'react-hot-toast'
import { ArrowLeft, Save, ArrowRight } from 'lucide-react'
import TextAnnotator from '@/components/TextAnnotator'

export default function AnnotatePage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const supabase = createSupabaseClient()
  
  const [text, setText] = useState<TextWithProject | null>(null)
  const [project, setProject] = useState<Project | null>(null)
  const [annotations, setAnnotations] = useState<AnnotationLabel[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user) {
      fetchText()
    }
  }, [user, params.textId])

  const fetchText = async () => {
    try {
      // Fetch text with project info
      const { data: textData, error: textError } = await supabase
        .from('texts')
        .select(`
          *,
          projects (*)
        `)
        .eq('id', params.textId)
        .single()

      if (textError || !textData) {
        toast.error('Text not found')
        router.push('/dashboard')
        return
      }

      const textWithProject = textData as TextWithProject
      setText(textWithProject)
      setProject(textWithProject.projects)

      // Check if user already has annotations for this text
      const { data: existingAnnotation } = await supabase
        .from('annotations')
        .select('labels')
        .eq('text_id', params.textId)
        .eq('user_id', user!.id)
        .single()

      if (existingAnnotation) {
        setAnnotations((existingAnnotation as { labels: AnnotationLabel[] }).labels || [])
      }
    } catch (error) {
      console.error('Error fetching text:', error)
      toast.error('Error loading text')
    } finally {
      setLoading(false)
    }
  }

  const saveAnnotations = async () => {
    if (!text || !user) return

    setSaving(true)
    try {
      const { error } = await supabase
        .from('annotations')
        .upsert({
          text_id: text.id,
          user_id: user.id,
          labels: annotations
        } as any)

      if (error) {
        toast.error(error.message)
      } else {
        toast.success('Annotations saved successfully!')
        // Navigate to questionnaire
        router.push(`/questionnaire/${text.id}`)
      }
    } catch (error) {
      toast.error('Error saving annotations')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!text || !project) {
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
                onClick={() => router.back()}
                className="flex items-center text-primary-600 hover:text-primary-700 mr-6"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Annotate Text</h1>
                <p className="text-gray-600">{project.title}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={saveAnnotations}
                disabled={saving || annotations.length === 0}
                className="btn btn-primary"
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? 'Saving...' : 'Save & Continue'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Project Labels */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Available Labels</h2>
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

        {/* Text Annotator */}
        <TextAnnotator
          text={text.content}
          labels={project.labels}
          onAnnotationsChange={setAnnotations}
          initialAnnotations={annotations}
        />

        {/* Progress Indicator */}
        <div className="mt-8 bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                annotations.length > 0 ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                {annotations.length > 0 ? '✓' : '1'}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Annotation Complete</p>
                <p className="text-xs text-gray-500">
                  {annotations.length} annotation{annotations.length !== 1 ? 's' : ''} created
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-600 flex items-center justify-center">
                2
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Questionnaire</p>
                <p className="text-xs text-gray-400">Next step</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex justify-between">
          <button
            onClick={() => router.back()}
            className="btn btn-outline"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Project
          </button>
          
          <button
            onClick={saveAnnotations}
            disabled={saving || annotations.length === 0}
            className="btn btn-primary px-8"
          >
            <ArrowRight className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Continue to Questionnaire'}
          </button>
        </div>
      </div>
    </div>
  )
}
