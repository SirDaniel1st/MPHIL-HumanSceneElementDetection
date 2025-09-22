'use client'

import { useAuth } from '@/lib/auth-context'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createSupabaseClient, Project } from '@/lib/supabase'
import { Plus, Settings, FileText, Users, BarChart3, ExternalLink } from 'lucide-react'
import RouteGuard from '@/components/RouteGuard'

export default function DashboardPage() {
  const { user, signOut } = useAuth()
  const [userData, setUserData] = useState<any>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [loadingProjects, setLoadingProjects] = useState(true)
  const router = useRouter()
  const supabase = createSupabaseClient()

  useEffect(() => {
    if (user) {
      // Fetch user data
      supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()
        .then(({ data }) => {
          if (data) {
            setUserData(data)
          }
        })
    }
  }, [user, supabase])

  useEffect(() => {
    if (user && userData) {
      fetchProjects(user.id)
    }
  }, [user, userData, supabase])

  const fetchProjects = async (userId: string) => {
    try {
      let query = supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })

      // If user is admin, show their projects; if regular user, show all public projects
      if (userData?.is_admin) {
        query = query.eq('created_by', userId)
      } else {
        query = query.eq('is_public', true)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching projects:', error)
      } else {
        setProjects(data || [])
      }
    } catch (error) {
      console.error('Error fetching projects:', error)
    } finally {
      setLoadingProjects(false)
    }
  }

  if (loadingProjects) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <RouteGuard requireAuth requireConsent>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600">Welcome back, {userData?.name || user?.email}</p>
              </div>
              <div className="flex items-center space-x-4">
                {userData?.is_admin && (
                  <Link href="/projects/new" className="btn btn-primary">
                    <Plus className="h-4 w-4 mr-2" />
                    New Project
                  </Link>
                )}
                <button
                  onClick={() => signOut()}
                  className="btn btn-outline"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <FileText className="h-8 w-8 text-primary-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Projects</p>
                  <p className="text-2xl font-semibold text-gray-900">{projects.length}</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Active Projects</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {projects.filter(p => p.is_public).length}
                  </p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <BarChart3 className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Annotations</p>
                  <p className="text-2xl font-semibold text-gray-900">-</p>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Settings className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Settings</p>
                  <p className="text-2xl font-semibold text-gray-900">-</p>
                </div>
              </div>
            </div>
          </div>

          {/* Projects Section */}
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {userData?.is_admin ? 'Your Projects' : 'Available Projects'}
              </h2>
              {userData?.is_admin && (
                <Link href="/projects/new" className="btn btn-primary">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Project
                </Link>
              )}
            </div>

            {projects.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  {userData?.is_admin ? 'No projects' : 'No projects available'}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {userData?.is_admin 
                    ? 'Get started by creating a new project.' 
                    : 'No projects have been shared with you yet. Contact the administrator for access to projects.'
                  }
                </p>
                {userData?.is_admin && (
                  <div className="mt-6">
                    <Link href="/projects/new" className="btn btn-primary">
                      <Plus className="h-4 w-4 mr-2" />
                      Create your first project
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <div key={project.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">{project.title}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        project.is_public 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {project.is_public ? 'Public' : 'Private'}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {project.description || 'No description provided'}
                    </p>
                    
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">Labels:</p>
                      <div className="flex flex-wrap gap-1">
                        {project.labels.slice(0, 3).map((label, index) => (
                          <span key={index} className="px-2 py-1 bg-primary-100 text-primary-800 text-xs rounded">
                            {label}
                          </span>
                        ))}
                        {project.labels.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                            +{project.labels.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        Created {new Date(project.created_at).toLocaleDateString()}
                      </span>
                      <div className="flex space-x-2">
                        {userData?.is_admin ? (
                          <>
                            <Link
                              href={`/projects/${project.id}`}
                              className="btn btn-outline text-xs px-3 py-1"
                            >
                              <Settings className="h-3 w-3 mr-1" />
                              Manage
                            </Link>
                            {project.public_link && (
                              <button
                                onClick={() => navigator.clipboard.writeText(`${window.location.origin}/project/${project.public_link}`)}
                                className="btn btn-primary text-xs px-3 py-1"
                              >
                                <ExternalLink className="h-3 w-3 mr-1" />
                                Copy Link
                              </button>
                            )}
                          </>
                        ) : (
                          <Link
                            href={`/project/${project.public_link}`}
                            className="btn btn-primary text-xs px-3 py-1"
                          >
                            <ExternalLink className="h-3 w-3 mr-1" />
                            Access Project
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </RouteGuard>
  )
}