'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient, useSession } from '@/lib/auth-client'
import { Loader2, Upload, Copy } from 'lucide-react'

export default function SettingsPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [website, setWebsite] = useState('')
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [avatar, setAvatar] = useState('')
  const [uploadingAvatar, setUploadingAvatar] = useState(false)

  useEffect(() => {
    const loadProfile = async () => {
      if (session?.user) {
        setName(session.user.name || '')
        setEmail(session.user.email || '')

        // Load user profile from API
        try {
          const res = await fetch('/api/users/profile')
          if (res.ok) {
            const data = await res.json()
            if (data.profile) {
              setUsername(data.profile.username || '')
              setBio(data.profile.bio || '')
              setWebsite(data.profile.website || '')
              setAvatar(data.profile.avatar || '')
            }
          }
        } catch (error) {
          console.error('Error loading profile:', error)
        }
      }
    }

    loadProfile()
  }, [session])

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!session) {
    router.push('/auth/login')
    return null
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingAvatar(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/users/profile/avatar', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const error = await res.json()
        console.error('Error uploading avatar:', error)
        return
      }

      const data = await res.json()
      setAvatar(data.url)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (error) {
      console.error('Error uploading avatar:', error)
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          username,
          bio,
          website,
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        console.error('Error saving profile:', error)
        return
      }

      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (error) {
      console.error('Error saving profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const profileUrl = `creaprint.app/${username || 'profile'}`

  return (
    <div className="space-y-6">
      {/* Avatar Section */}
      <Card>
        <CardHeader>
          <CardTitle>Photo de profil</CardTitle>
          <CardDescription>
            Téléchargez une photo pour votre profil
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-6">
            {avatar ? (
              <img
                src={avatar}
                alt="Avatar"
                className="w-24 h-24 rounded-full object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white text-2xl font-bold">
                {name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                disabled={uploadingAvatar}
                className="hidden"
                id="avatar-input"
              />
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => document.getElementById('avatar-input')?.click()}
                disabled={uploadingAvatar}
              >
                <Upload className="w-4 h-4" />
                {uploadingAvatar ? 'Upload en cours...' : 'Changer la photo'}
              </Button>
              {avatar && (
                <p className="text-xs text-muted-foreground">
                  Photo uploadée avec succès
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Informations basiques</CardTitle>
          <CardDescription>
            Gérez vos informations personnelles
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Nom complet</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Votre nom"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              disabled
              placeholder="votre@email.com"
              className="bg-muted"
            />
            <p className="text-xs text-muted-foreground">
              L'email ne peut pas être modifié
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="username">Nom d'utilisateur public</Label>
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                  placeholder="monnom"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Votre profil public: <span className="text-primary">{profileUrl}</span>
                </p>
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Public Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Profil public</CardTitle>
          <CardDescription>
            Informations affichées sur votre profil public
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="bio">Biographie</Label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Décrivez-vous en quelques mots..."
              className="w-full p-2 border rounded-md bg-background resize-none"
              rows={4}
              maxLength={160}
            />
            <p className="text-xs text-muted-foreground">
              {bio.length}/160 caractères
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="website">Site web</Label>
            <Input
              id="website"
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://votresite.com"
            />
          </div>

          <div className="space-y-2">
            <Label>Liens sociaux</Label>
            <div className="space-y-2">
              <Input placeholder="https://twitter.com/votrecompte" />
              <Input placeholder="https://github.com/votrecompte" />
              <Input placeholder="https://linkedin.com/in/votrecompte" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save and Danger Zone */}
      <div className="space-y-6">
        {saved && (
          <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 text-green-900 dark:text-green-100 text-sm p-3 rounded-lg">
            ✓ Profil sauvegardé avec succès
          </div>
        )}

        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Sauvegarde...
              </>
            ) : (
              'Sauvegarder les modifications'
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
