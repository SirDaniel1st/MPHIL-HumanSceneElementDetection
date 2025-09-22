'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { createSupabaseClient } from '@/lib/supabase'
import { toast } from 'react-hot-toast'
import { ArrowLeft, Plus, X, Save } from 'lucide-react'

const defaultQuestionnaire = {
  part1: [
    {"id": "objects", "label": "Key Objects / Landmarks"},
    {"id": "relationships", "label": "Spatial Relationships & Layout"},
    {"id": "scene_type", "label": "Scene Type & Context"},
    {"id": "attributes", "label": "Major Scene Attributes"},
    {"id": "lighting", "label": "Lighting Conditions"},
    {"id": "atmosphere", "label": "Atmosphere / Emotional Tone"},
    {"id": "descriptive_attrs", "label": "Descriptive Object Attributes"},
    {"id": "minor_props", "label": "Minor Props & Decorative Details"},
    {"id": "characters", "label": "Characters / Entities (Optional)"}
  ],
  part2: { "ranking_required": 5 },
  part3: [
    {"id": "challenges", "question": "Were there any categories or elements you found challenging to classify or rate?"},
    {"id": "cues", "question": "What cues or details in the text most strongly influenced your importance ratings?"},
    {"id": "less_important", "question": "Did any particular elements seem less important, and why?"},
    {"id": "comments", "question": "Additional comments"}
  ]
}

export default function NewProjectPage() {
  const { user } = useAuth()
  const router = useRouter()
  const supabase = createSupabaseClient()
  const [loading, setLoading] = useState(false)
  const [userData, setUserData] = useState<any>(null)
  const [userLoading, setUserLoading] = useState(true)
  
  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [labels, setLabels] = useState<string[]>(['Person', 'Place', 'Organization'])
  const [newLabel, setNewLabel] = useState('')
  const [questionnaire, setQuestionnaire] = useState(defaultQuestionnaire)
  const [isPublic, setIsPublic] = useState(false)

  useEffect(() => {
    if (user) {
      // Fetch user data to check admin status
      supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()
        .then(({ data }) => {
          if (data) {
            setUserData(data)
            if (!data.is_admin) {
              toast.error('Access denied. Only administrators can create projects.')
              router.push('/dashboard')
            }
          }
        })
        .catch(() => {
          toast.error('Error fetching user data')
          router.push('/dashboard')
        })
        .finally(() => {
          setUserLoading(false)
        })
    } else {
      router.push('/auth/login')
    }
  }, [user, router, supabase])

  const addLabel = () => {
    if (newLabel.trim() && !labels.includes(newLabel.trim())) {
      setLabels([...labels, newLabel.trim()])
      setNewLabel('')
    }
  }

  const removeLabel = (index: number) => {
    setLabels(labels.filter((_, i) => i !== index))
  }

  const addQuestionnaireItem = (part: 'part1' | 'part3') => {
    const newItem = part === 'part1' 
      ? { id: `item_${Date.now()}`, label: '' }
      : { id: `question_${Date.now()}`, question: '' }
    
    setQuestionnaire({
      ...questionnaire,
      [part]: [...questionnaire[part], newItem]
    })
  }

  const updateQuestionnaireItem = (part: 'part1' | 'part3', index: number, field: string, value: string) => {
    const updated = [...questionnaire[part]]
    updated[index] = { ...updated[index], [field]: value }
    setQuestionnaire({ ...questionnaire, [part]: updated })
  }

  const removeQuestionnaireItem = (part: 'part1' | 'part3', index: number) => {
    const updated = questionnaire[part].filter((_, i) => i !== index)
    setQuestionnaire({ ...questionnaire, [part]: updated })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim()) {
      toast.error('Please enter a project title')
      return
    }

    if (labels.length === 0) {
      toast.error('Please add at least one label')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase
        .from('projects')
        .insert({
          title: title.trim(),
          description: description.trim() || null,
          labels,
          questionnaire,
          is_public: isPublic,
          created_by: user!.id
        } as any)
        .select()
        .single()

      if (error) {
        toast.error(error.message)
      } else {
        toast.success('Project created successfully!')
        router.push(`/projects/${data.id}`)
      }
    } catch (error) {
      toast.error('An unexpected error occurred')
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

  if (!userData?.is_admin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-4">Only administrators can create projects.</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="btn btn-primary"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-6">
            <button
              onClick={() => router.back()}
              className="flex items-center text-primary-600 hover:text-primary-700 mr-6"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Create New Project</h1>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Basic Information</h2>
            
            <div className="space-y-6">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Project Title *
                </label>
                <input
                  type="text"
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input"
                  placeholder="Enter project title"
                  required
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input"
                  rows={4}
                  placeholder="Enter project description"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="isPublic" className="ml-2 text-sm text-gray-700">
                  Make this project public (anyone with the link can participate)
                </label>
              </div>
            </div>
          </div>

          {/* Labels */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Annotation Labels</h2>
            
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLabel())}
                  className="input flex-1"
                  placeholder="Add a new label"
                />
                <button
                  type="button"
                  onClick={addLabel}
                  className="btn btn-primary"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {labels.map((label, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 bg-primary-100 text-primary-800 text-sm rounded-full"
                  >
                    {label}
                    <button
                      type="button"
                      onClick={() => removeLabel(index)}
                      className="ml-2 text-primary-600 hover:text-primary-800"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Questionnaire Configuration */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Questionnaire Configuration</h2>
            
            {/* Part 1 - Elements */}
            <div className="mb-8">
              <h3 className="text-md font-medium text-gray-800 mb-4">Part 1: Elements to Rate</h3>
              <div className="space-y-3">
                {questionnaire.part1.map((item, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => updateQuestionnaireItem('part1', index, 'label', e.target.value)}
                      className="input flex-1"
                      placeholder="Element label"
                    />
                    <button
                      type="button"
                      onClick={() => removeQuestionnaireItem('part1', index)}
                      className="btn btn-outline text-red-600 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addQuestionnaireItem('part1')}
                  className="btn btn-outline"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Element
                </button>
              </div>
            </div>

            {/* Part 2 - Ranking */}
            <div className="mb-8">
              <h3 className="text-md font-medium text-gray-800 mb-4">Part 2: Ranking Configuration</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of items to rank
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={questionnaire.part2.ranking_required}
                  onChange={(e) => setQuestionnaire({
                    ...questionnaire,
                    part2: { ranking_required: parseInt(e.target.value) || 5 }
                  })}
                  className="input w-32"
                />
              </div>
            </div>

            {/* Part 3 - Reflection Questions */}
            <div>
              <h3 className="text-md font-medium text-gray-800 mb-4">Part 3: Reflection Questions</h3>
              <div className="space-y-3">
                {questionnaire.part3.map((item, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={item.question}
                      onChange={(e) => updateQuestionnaireItem('part3', index, 'question', e.target.value)}
                      className="input flex-1"
                      placeholder="Reflection question"
                    />
                    <button
                      type="button"
                      onClick={() => removeQuestionnaireItem('part3', index)}
                      className="btn btn-outline text-red-600 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addQuestionnaireItem('part3')}
                  className="btn btn-outline"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Question
                </button>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary px-8 py-3 text-lg"
            >
              <Save className="h-5 w-5 mr-2" />
              {loading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
