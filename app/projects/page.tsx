'use client'

import { useSession } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, Folder } from 'lucide-react'

export default function ProjectsPage() {
  const { data: session, isPending } = useSession()
  const router = useRouter()

  if (isPending) {
    return <div className="flex items-center justify-center min-h-screen">Chargement...</div>
  }

  if (!session?.user) {
    router.push('/auth/login')
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold">Mes projets</h1>
            <p className="text-muted-foreground mt-2">Tous vos projets de brochures</p>
          </div>
          <Link href="/">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Nouveau projet
            </Button>
          </Link>
        </div>

        {/* Empty state */}
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Folder className="w-16 h-16 text-muted-foreground mb-4" />
          <h2 className="text-2xl font-semibold mb-2">Aucun projet</h2>
          <p className="text-muted-foreground mb-6">
            Vous n'avez pas encore créé de projet. Commencez en sélectionnant un template.
          </p>
          <Link href="/">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Créer un projet
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
