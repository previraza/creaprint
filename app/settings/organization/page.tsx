'use client'

import { useEffect, useState } from 'react'
import { useListOrganizations, useSession } from '@/lib/auth-client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Plus, Users, Trash2, Loader2 } from 'lucide-react'

export default function OrganizationPage() {
  const { data: session } = useSession()
  const { data: organizations, isPending } = useListOrganizations()
  const [newOrgName, setNewOrgName] = useState('')
  const [loading, setLoading] = useState(false)

  const handleCreateOrganization = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      // Create organization via better-auth
      // await authClient.organization.create({ name: newOrgName })
      setNewOrgName('')
    } catch (error) {
      console.error('Error creating organization:', error)
    } finally {
      setLoading(false)
    }
  }

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Create Organization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Créer une organisation
          </CardTitle>
          <CardDescription>
            Créez une nouvelle organisation pour collaborer
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateOrganization} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="org-name">Nom de l&apos;organisation</Label>
              <Input
                id="org-name"
                placeholder="Ex: Mon Agence Créative"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Création...
                </>
              ) : (
                'Créer'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Organizations List */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Vos organisations</h3>
        {organizations && organizations.length > 0 ? (
          <div className="space-y-3">
            {organizations.map((org) => (
              <Card key={org.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">{org.name}</h4>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary">
                          <Users className="w-3 h-3 mr-1" />
                          1 membre
                        </Badge>
                        {/* Show role if available */}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        Gérer
                      </Button>
                      {/* Only show delete if user is owner */}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">
                Vous n&apos;avez pas encore créé d&apos;organisation
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
