'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { BrochureEditor } from '@/components/brochure-editor'
import { useEditorStore } from '@/lib/editor-store'
import type { BrochureTemplate } from '@/lib/templates'

export default function EditorTemplatePage() {
  const params = useParams()
  const router = useRouter()
  const templateId = params.id as string
  const { currentTemplate, setTemplate } = useEditorStore()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Fetch template from API
    const loadTemplate = async () => {
      try {
        const res = await fetch(`/api/templates?id=${templateId}`)
        if (!res.ok) {
          setError('Template non trouvé')
          setLoading(false)
          return
        }

        const data = await res.json()
        const templateRecord = data.templates?.[0]

        if (templateRecord && templateRecord.templateData) {
          // Extract the actual template data from the DB record
          const template = templateRecord.templateData as BrochureTemplate
          setTemplate(template)
        } else {
          setError('Template non trouvé')
        }
        setLoading(false)
      } catch (err) {
        console.error('Error loading template:', err)
        setError('Erreur lors du chargement du template')
        setLoading(false)
      }
    }

    loadTemplate()
  }, [templateId, setTemplate])

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-red-500">{error}</p>
        <button
          onClick={() => router.push('/templates')}
          className="px-4 py-2 bg-primary text-primary-foreground rounded"
        >
          Retour aux templates
        </button>
      </div>
    )
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Chargement du template...</div>
  }

  if (!currentTemplate) {
    return <div className="flex items-center justify-center min-h-screen">Erreur: Template non disponible</div>
  }

  const handleBack = () => {
    router.push('/templates')
  }

  return <BrochureEditor onBack={handleBack} />
}
