'use client'

import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { useEffect, useState } from 'react'
import { createSupabaseClient, Text, TextWithProject, Project, Part1Element, Part2Ranking, Part3Reflection } from '@/lib/supabase'
import { toast } from 'react-hot-toast'
import { ArrowLeft, ArrowRight, Check, Star, Plus, X } from 'lucide-react'

// Color palette for different labels (same as TextAnnotator)
const LABEL_COLORS = [
  'bg-blue-200 text-blue-800 border-blue-300',
  'bg-green-200 text-green-800 border-green-300',
  'bg-yellow-200 text-yellow-800 border-yellow-300',
  'bg-purple-200 text-purple-800 border-purple-300',
  'bg-pink-200 text-pink-800 border-pink-300',
  'bg-indigo-200 text-indigo-800 border-indigo-300',
  'bg-red-200 text-red-800 border-red-300',
  'bg-orange-200 text-orange-800 border-orange-300',
  'bg-teal-200 text-teal-800 border-teal-300',
  'bg-cyan-200 text-cyan-800 border-cyan-300',
]

const getLabelColor = (label: string, labels: string[]) => {
  const index = labels.indexOf(label)
  return LABEL_COLORS[index % LABEL_COLORS.length]
}

export default function QuestionnairePage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const supabase = createSupabaseClient()
  
  const [text, setText] = useState<TextWithProject | null>(null)
  const [project, setProject] = useState<Project | null>(null)
  const [currentPart, setCurrentPart] = useState(1)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [annotations, setAnnotations] = useState<any[]>([])

  // Part 1 state - now using annotations as base
  const [part1Elements, setPart1Elements] = useState<Part1Element[]>([])

  // Part 2 state
  const [part2Rankings, setPart2Rankings] = useState<Part2Ranking[]>([])
  const [availableElements, setAvailableElements] = useState<string[]>([])

  // Part 3 state
  const [part3Reflection, setPart3Reflection] = useState<Part3Reflection>({
    challenges: '',
    cues: '',
    less_important: '',
    comments: ''
  })

  useEffect(() => {
    if (user) {
      fetchText()
    }
  }, [user, params.textId])

  const fetchText = async () => {
    try {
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

      // Fetch annotations for this text
      const { data: annotationData } = await supabase
        .from('annotations')
        .select('labels')
        .eq('text_id', params.textId)
        .eq('user_id', user!.id)
        .single()

      if (annotationData) {
        setAnnotations(annotationData.labels || [])
        // Initialize part1Elements with annotations
        initializePart1Elements(annotationData.labels || [], textWithProject.content)
      }

      // Check if user already has responses for this text
      const { data: existingAnnotation } = await supabase
        .from('annotations')
        .select(`
          id,
          responses (*)
        `)
        .eq('text_id', params.textId)
        .eq('user_id', user!.id)
        .single()

      if (existingAnnotation?.responses?.[0]) {
        const response = existingAnnotation.responses[0]
        setPart1Elements(response.part1_elements || [])
        setPart2Rankings(response.part2_ranking || [])
        setPart3Reflection(response.part3_reflection || {})
      }
    } catch (error) {
      console.error('Error fetching text:', error)
      toast.error('Error loading text')
    } finally {
      setLoading(false)
    }
  }

  const initializePart1Elements = (annotations: any[], textContent: string) => {
    const elements = annotations.map((annotation, index) => ({
      category: annotation.label,
      element: textContent.slice(annotation.start, annotation.end),
      description: '',
      rating: 1
    }))
    setPart1Elements(elements)
  }

  const renderTextWithAnnotations = () => {
    if (!text || annotations.length === 0) {
      return <span>{text?.content}</span>
    }

    // Sort annotations by start position
    const sortedAnnotations = [...annotations].sort((a, b) => a.start - b.start)
    
    let lastIndex = 0
    const elements: JSX.Element[] = []

    sortedAnnotations.forEach((annotation, index) => {
      // Add text before annotation
      if (annotation.start > lastIndex) {
        elements.push(
          <span key={`text-${lastIndex}`}>
            {text.content.slice(lastIndex, annotation.start)}
          </span>
        )
      }

      // Add annotation with label-specific color
      const colorClass = getLabelColor(annotation.label, project?.labels || [])
      elements.push(
        <span
          key={`annotation-${index}`}
          className={`highlight ${colorClass} px-1 rounded border`}
          title={`${annotation.label} (${annotation.start}-${annotation.end})`}
        >
          {text.content.slice(annotation.start, annotation.end)}
        </span>
      )

      lastIndex = annotation.end
    })

    // Add remaining text
    if (lastIndex < text.content.length) {
      elements.push(
        <span key={`text-${lastIndex}`}>
          {text.content.slice(lastIndex)}
        </span>
      )
    }

    return <>{elements}</>
  }

  const updatePart1Element = (index: number, field: keyof Part1Element, value: string | number) => {
    const updated = [...part1Elements]
    updated[index] = { ...updated[index], [field]: value }
    setPart1Elements(updated)
  }

  const addPart2Ranking = () => {
    if (part2Rankings.length >= project?.questionnaire.part2.ranking_required!) {
      toast.error(`Maximum ${project?.questionnaire.part2.ranking_required} rankings allowed`)
      return
    }

    setPart2Rankings([...part2Rankings, {
      rank: part2Rankings.length + 1,
      element: '',
      reason: ''
    }])
  }

  const removePart2Ranking = (index: number) => {
    const updated = part2Rankings.filter((_, i) => i !== index)
    // Reorder ranks
    const reordered = updated.map((item, i) => ({ ...item, rank: i + 1 }))
    setPart2Rankings(reordered)
  }

  const updatePart2Ranking = (index: number, field: keyof Part2Ranking, value: string | number) => {
    const updated = [...part2Rankings]
    updated[index] = { ...updated[index], [field]: value }
    setPart2Rankings(updated)
  }

  const saveResponses = async () => {
    if (!text || !user) return

    setSaving(true)
    try {
      // First, get the annotation ID
      const { data: annotation } = await supabase
        .from('annotations')
        .select('id')
        .eq('text_id', text.id)
        .eq('user_id', user.id)
        .single()

      if (!annotation) {
        toast.error('No annotation found. Please complete annotation first.')
        return
      }

      // Save or update responses
      const { error } = await supabase
        .from('responses')
        .upsert({
          annotation_id: annotation.id,
          part1_elements: part1Elements,
          part2_ranking: part2Rankings,
          part3_reflection: part3Reflection
        } as any)

      if (error) {
        toast.error(error.message)
      } else {
        toast.success('Questionnaire completed successfully!')
        router.push('/dashboard')
      }
    } catch (error) {
      toast.error('Error saving responses')
    } finally {
      setSaving(false)
    }
  }

  const nextPart = () => {
    if (currentPart === 1) {
      // Extract unique elements from part 1 for part 2
      const elements = [...new Set(part1Elements.map(e => e.element).filter(Boolean))]
      setAvailableElements(elements)
    }
    setCurrentPart(currentPart + 1)
  }

  const prevPart = () => {
    setCurrentPart(currentPart - 1)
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
                <h1 className="text-2xl font-bold text-gray-900">Questionnaire</h1>
                <p className="text-gray-600">{project.title}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                Part {currentPart} of 3
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            {[1, 2, 3].map((part) => (
              <div key={part} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  part <= currentPart ? 'bg-primary-600 text-white' : 'bg-gray-300 text-gray-600'
                }`}>
                  {part < currentPart ? <Check className="h-4 w-4" /> : part}
                </div>
                {part < 3 && (
                  <div className={`w-16 h-1 mx-2 ${
                    part < currentPart ? 'bg-primary-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>Elements & Ratings</span>
            <span>Ranking</span>
            <span>Reflection</span>
          </div>
        </div>

        {/* Annotated Text Display - Always shown at top */}
        <div className="card mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Annotated Text</h2>
          <p className="text-gray-600 mb-4">
            Review the text you annotated in the previous step. Use this to help you complete the questionnaire.
          </p>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <div className="text-gray-900 leading-relaxed">
              {renderTextWithAnnotations()}
            </div>
          </div>
          
          {/* Annotation Legend */}
          {annotations.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Annotation Legend:</h3>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set(annotations.map(a => a.label))).map((label) => (
                  <span
                    key={label}
                    className={`px-2 py-1 text-xs rounded border ${getLabelColor(label, project?.labels || [])}`}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Part 1: Elements and Ratings Table */}
        {currentPart === 1 && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Part 1: Elements and Importance Ratings</h2>
            <p className="text-gray-600 mb-6">
              Review your annotated elements below. Add a description and rate their importance (1-5 scale).
            </p>

            {part1Elements.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Annotated Element
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Label
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Importance Rating
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {part1Elements.map((element, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                            {element.element}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded border ${getLabelColor(element.category, project.labels)}`}>
                            {element.category}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="text"
                            value={element.description}
                            onChange={(e) => updatePart1Element(index, 'description', e.target.value)}
                            className="input text-sm w-full"
                            placeholder="Add description..."
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <input
                              type="range"
                              min="1"
                              max="5"
                              value={element.rating}
                              onChange={(e) => updatePart1Element(index, 'rating', parseInt(e.target.value))}
                              className="flex-1"
                            />
                            <div className="flex space-x-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${
                                    star <= element.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm font-medium text-gray-700 w-4">{element.rating}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No annotations found. Please complete the annotation step first.</p>
              </div>
            )}
          </div>
        )}

        {/* Part 2: Ranking */}
        {currentPart === 2 && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Part 2: Element Ranking</h2>
            <p className="text-gray-600 mb-6">
              Select and rank the top {project.questionnaire.part2.ranking_required} most important elements from your list.
            </p>

            <div className="space-y-4">
              {part2Rankings.map((ranking, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center space-x-4">
                    <span className="text-lg font-bold text-gray-700 w-8">#{ranking.rank}</span>
                    <div className="flex-1">
                      <select
                        value={ranking.element}
                        onChange={(e) => updatePart2Ranking(index, 'element', e.target.value)}
                        className="input mb-2"
                      >
                        <option value="">Select element</option>
                        {availableElements.map((element) => (
                          <option key={element} value={element}>
                            {element}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={ranking.reason}
                        onChange={(e) => updatePart2Ranking(index, 'reason', e.target.value)}
                        className="input"
                        placeholder="Why is this element important?"
                      />
                    </div>
                    <button
                      onClick={() => removePart2Ranking(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {part2Rankings.length < project.questionnaire.part2.ranking_required && (
              <button
                onClick={addPart2Ranking}
                className="btn btn-outline mt-4"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Ranking
              </button>
            )}
          </div>
        )}

        {/* Part 3: Reflection */}
        {currentPart === 3 && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Part 3: Reflection</h2>
            <p className="text-gray-600 mb-6">
              Please reflect on your annotation and rating process.
            </p>

            <div className="space-y-6">
              {project.questionnaire.part3.map((question) => (
                <div key={question.id}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {question.question}
                  </label>
                  <textarea
                    value={part3Reflection[question.id as keyof Part3Reflection] || ''}
                    onChange={(e) => setPart3Reflection({
                      ...part3Reflection,
                      [question.id]: e.target.value
                    })}
                    className="input h-24"
                    placeholder="Your response..."
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <button
            onClick={prevPart}
            disabled={currentPart === 1}
            className="btn btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous
          </button>

          <div className="flex space-x-4">
            {currentPart === 3 ? (
              <button
                onClick={saveResponses}
                disabled={saving}
                className="btn btn-primary"
              >
                {saving ? 'Saving...' : 'Complete Questionnaire'}
              </button>
            ) : (
              <button
                onClick={nextPart}
                className="btn btn-primary"
              >
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}