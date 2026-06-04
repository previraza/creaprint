'use client'

import { useSession, useListOrganizations } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { useRouter, useParams } from 'next/navigation'
import { Users, Plus } from 'lucide-react'

export default function OrgPage() {
  const { data: session, isPending } = useSession()
  const { data: organizations } = useListOrganizations()
  const router = useRouter()
  const params = useParams()
  const orgId = params.id as string

  if (isPending) {
    return <div className="flex items-center justify-center min-h-screen">Chargement...</div>
  }

  if (!session?.user) {
    router.push('/auth/login')
    return null
  }

  const organization = organizations?.find((o) => o.id === orgId)

  if (!organization) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Organisation non trouvée</h1>
            <Button onClick={() => router.back()}>Retour</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">{organization.name}</h1>
          <p className="text-muted-foreground">
            Gérez les paramètres et les membres de votre organisation
          </p>
        </div>

        {/* Members section */}
        <div className="bg-card border rounded-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              <h2 className="text-2xl font-bold">Membres</h2>
            </div>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Inviter un membre
            </Button>
          </div>

          <div className="text-center py-12 text-muted-foreground">
            <p>Les détails des membres seront disponibles bientôt</p>
          </div>
        </div>
      </div>
    </div>
  )
}
