'use client'

import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { useEffect, useState } from 'react'
import { createSupabaseClient, Project, Text } from '@/lib/supabase'
import { toast } from 'react-hot-toast'
import { ArrowLeft, Settings, Upload, Users, ExternalLink, Download, Plus, FileText } from 'lucide-react'

export default function ProjectPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const supabase = createSupabaseClient()
  
  const [project, setProject] = useState<Project | null>(null)
  const [texts, setTexts] = useState<Text[]>([])
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'texts' | 'annotations' | 'settings'>('overview')

  useEffect(() => {
    if (user) {
      fetchUserData()
    }
  }, [user])

  useEffect(() => {
    if (user && userData) {
      fetchProject()
      fetchTexts()
    }
  }, [user, userData, params.id])

  const fetchUserData = async () => {
    try {
      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('id', user!.id)
        .single()
      
      if (data) {
        setUserData(data)
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
    }
  }

  const fetchProject = async () => {
    try {
      let query = supabase
        .from('projects')
        .select('*')
        .eq('id', params.id)

      // If user is admin, allow access to any project; if regular user, only public projects
      if (userData?.is_admin) {
        // Admin can access any project
      } else {
        query = query.eq('is_public', true)
      }

      const { data, error } = await query.single()

      if (error) {
        toast.error('Project not found or access denied')
        router.push('/dashboard')
      } else {
        setProject(data)
      }
    } catch (error) {
      console.error('Error fetching project:', error)
      toast.error('Error loading project')
    }
  }

  const fetchTexts = async () => {
    try {
      const { data, error } = await supabase
        .from('texts')
        .select('*')
        .eq('project_id', params.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching texts:', error)
      } else {
        setTexts(data || [])
      }
    } catch (error) {
      console.error('Error fetching texts:', error)
    } finally {
      setLoading(false)
    }
  }

  const generatePublicLink = async () => {
    if (!project) return

    try {
      const publicLink = crypto.randomUUID()
      const { error } = await supabase
        .from('projects')
        .update({ public_link: publicLink } as any)
        .eq('id', project.id)

      if (error) {
        toast.error(error.message)
      } else {
        setProject({ ...project, public_link: publicLink })
        toast.success('Public link generated!')
      }
    } catch (error) {
      toast.error('Error generating public link')
    }
  }

  const copyPublicLink = () => {
    if (project?.public_link) {
      navigator.clipboard.writeText(`${window.location.origin}/project/${project.public_link}`)
      toast.success('Public link copied to clipboard!')
    }
  }

  const uploadTexts = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    const textsToUpload = []
    for (const file of Array.from(files)) {
      const content = await file.text()
      textsToUpload.push({
        project_id: params.id,
        content: content.trim()
      })
    }

    try {
      const { error } = await supabase
        .from('texts')
        .insert(textsToUpload as any)

      if (error) {
        toast.error(error.message)
      } else {
        toast.success(`${textsToUpload.length} texts uploaded successfully!`)
        fetchTexts()
      }
    } catch (error) {
      toast.error('Error uploading texts')
    }
  }

  const exportData = async () => {
    if (!project) return

    try {
      // Fetch annotations and responses
      const { data: annotations } = await supabase
        .from('annotations')
        .select(`
          *,
          responses (*),
          texts (content),
          users (name, email)
        `)
        .eq('texts.project_id', project.id)

      // Create CSV data
      const csvData = annotations?.map(annotation => ({
        'Text ID': annotation.text_id,
        'User': annotation.users?.name || annotation.users?.email,
        'Labels': JSON.stringify(annotation.labels),
        'Part 1 Elements': JSON.stringify(annotation.responses?.[0]?.part1_elements || []),
        'Part 2 Ranking': JSON.stringify(annotation.responses?.[0]?.part2_ranking || []),
        'Part 3 Reflection': JSON.stringify(annotation.responses?.[0]?.part3_reflection || {}),
        'Created At': annotation.created_at
      })) || []

      // Convert to CSV
      const headers = Object.keys(csvData[0] || {})
      const csvContent = [
        headers.join(','),
        ...csvData.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
      ].join('\n')

      // Download CSV
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${project.title}_export.csv`
      a.click()
      window.URL.revokeObjectURL(url)

      toast.success('Data exported successfully!')
    } catch (error) {
      toast.error('Error exporting data')
    }
  }

  if (loading) {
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
                onClick={() => router.back()}
                className="flex items-center text-primary-600 hover:text-primary-700 mr-6"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
                <p className="text-gray-600">{project.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={exportData}
                className="btn btn-outline"
              >
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className="btn btn-outline"
              >
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: FileText },
              { id: 'texts', label: 'Texts', icon: Upload },
              { id: 'annotations', label: 'Annotations', icon: Users },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'overview' | 'texts' | 'annotations' | 'settings')}
                className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Project Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="card">
                <div className="flex items-center">
                  <FileText className="h-8 w-8 text-primary-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Texts</p>
                    <p className="text-2xl font-semibold text-gray-900">{texts.length}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <Users className="h-8 w-8 text-green-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Annotations</p>
                    <p className="text-2xl font-semibold text-gray-900">-</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <ExternalLink className="h-8 w-8 text-blue-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Status</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {project.is_public ? 'Public' : 'Private'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <Settings className="h-8 w-8 text-purple-600" />
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Labels</p>
                    <p className="text-2xl font-semibold text-gray-900">{project.labels.length}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Labels */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Annotation Labels</h3>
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

            {/* Public Link */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Sharing</h3>
              {project.public_link ? (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Share this link with participants to allow them to access and annotate texts:
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={`${window.location.origin}/project/${project.public_link}`}
                      readOnly
                      className="input flex-1"
                    />
                    <button
                      onClick={copyPublicLink}
                      className="btn btn-primary"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Copy Link
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Generate a public link to share this project with participants.
                  </p>
                  <button
                    onClick={generatePublicLink}
                    className="btn btn-primary"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Generate Public Link
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'texts' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Texts</h3>
              <label className="btn btn-primary cursor-pointer">
                <Upload className="h-4 w-4 mr-2" />
                Upload Texts
                <input
                  type="file"
                  multiple
                  accept=".txt"
                  onChange={uploadTexts}
                  className="hidden"
                />
              </label>
            </div>

            {texts.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No texts uploaded</h3>
                <p className="mt-1 text-sm text-gray-500">Upload text files to get started.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {texts.map((text) => (
                  <div key={text.id} className="card">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="text-sm text-gray-600 mb-2">
                          Text ID: {text.id.slice(0, 8)}...
                        </p>
                        <p className="text-gray-900 line-clamp-3">
                          {text.content}
                        </p>
                        <p className="text-xs text-gray-500 mt-2">
                          {text.content.length} characters • Created {new Date(text.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="ml-4">
                        <button
                          onClick={() => router.push(`/annotate/${text.id}`)}
                          className="btn btn-primary text-sm"
                        >
                          Annotate
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'annotations' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Annotations</h3>
            <p className="text-gray-600">Annotation data will be displayed here once participants start annotating texts.</p>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project Title
                  </label>
                  <input
                    type="text"
                    value={project.title}
                    className="input"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={project.description || ''}
                    className="input"
                    rows={3}
                    readOnly
                  />
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={project.is_public}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    readOnly
                  />
                  <label className="ml-2 text-sm text-gray-700">
                    Public project (anyone with the link can participate)
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
