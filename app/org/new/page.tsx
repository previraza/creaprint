'use client'

import { useSession } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'

export default function NewOrgPage() {
  const { data: session, isPending } = useSession()
  const router = useRouter()
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [loading, setLoading] = useState(false)

  if (isPending) {
    return <div className="flex items-center justify-center min-h-screen">Chargement...</div>
  }

  if (!session?.user) {
    router.push('/auth/login')
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Créer l'organisation via l'API
    console.log('Créer organisation:', { name, slug })
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Créer une organisation</h1>
          <p className="text-muted-foreground">
            Créez une nouvelle organisation pour collaborer avec votre équipe
          </p>
        </div>

        <div className="bg-card border rounded-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Nom de l'organisation</Label>
              <Input
                id="name"
                type="text"
                placeholder="Ma super agence"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">URL de l'organisation (slug)</Label>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">creaprint.app/org/</span>
                <Input
                  id="slug"
                  type="text"
                  placeholder="ma-super-agence"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                  required
                  className="flex-1"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Lettres, chiffres et tirets uniquement. Vous pourrez changer cela plus tard.
              </p>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={loading || !name || !slug}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Création...
                  </>
                ) : (
                  'Créer l\'organisation'
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Annuler
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
