'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { BrochureEditor } from '@/components/brochure-editor'
import { useEditorStore } from '@/lib/editor-store'
import type { BrochureTemplate } from '@/lib/templates'

export default function EditorProjectPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string
  const { currentTemplate, setTemplate } = useEditorStore()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Fetch project data from API
    const loadProject = async () => {
      try {
        const res = await fetch(`/api/projects/${projectId}`)
        if (!res.ok) {
          setError('Projet non trouvé')
          setLoading(false)
          return
        }

        const project = await res.json()

        // Convert project data back to template format
        const template: BrochureTemplate = project.templateData

        setTemplate(template)
        setLoading(false)
      } catch (err) {
        console.error('Error loading project:', err)
        setError('Erreur lors du chargement du projet')
        setLoading(false)
      }
    }

    loadProject()
  }, [projectId, setTemplate])

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-red-500">{error}</p>
        <button
          onClick={() => router.push('/projects')}
          className="px-4 py-2 bg-primary text-primary-foreground rounded"
        >
          Retour aux projets
        </button>
      </div>
    )
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Chargement du projet...</div>
  }

  if (!currentTemplate) {
    return <div className="flex items-center justify-center min-h-screen">Erreur: Template non disponible</div>
  }

  const handleBack = () => {
    router.push('/projects')
  }

  return <BrochureEditor onBack={handleBack} />
}
