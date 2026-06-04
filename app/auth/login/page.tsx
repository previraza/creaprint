'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth-client'
import { Mail, Lock, Loader2, Palette, Layout, Zap, Share2 } from 'lucide-react'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await authClient.signIn.email({
        email,
        password,
      })
      router.push('/')
    } catch (err: any) {
      setError(err.message || 'Failed to sign in')
    } finally {
      setLoading(false)
    }
  }

  const features = [
    { icon: Palette, label: 'Design intuitif' },
    { icon: Layout, label: 'Mise en page fluide' },
    { icon: Zap, label: 'Performance' },
    { icon: Share2, label: 'Collaboration' },
  ]

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 gap-0">
      {/* Left side - Illustration */}
      <div className="hidden lg:flex items-center justify-center bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 relative overflow-hidden p-8">
        {/* Rotated background cards */}
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Card 1 - rotated 45deg */}
          <div className="absolute w-80 h-80 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 transform -rotate-45 shadow-2xl" />

          {/* Card 2 - rotated opposite */}
          <div className="absolute w-72 h-72 bg-white/20 backdrop-blur-md rounded-2xl border border-white/20 transform rotate-12 shadow-2xl -top-20 -right-10" />

          {/* Card 3 */}
          <div className="absolute w-64 h-64 bg-white/15 backdrop-blur-md rounded-2xl border border-white/20 transform -rotate-12 shadow-2xl -bottom-10 -left-20" />
        </div>

        {/* Content */}
        <div className="relative z-10 text-white text-center max-w-md">
          <h1 className="text-4xl font-bold mb-6">Creaprint</h1>
          <p className="text-xl mb-12 text-white/90">
            Créez des brochures magnifiques en quelques minutes
          </p>

          <div className="space-y-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon
              return (
                <div key={idx} className="flex items-center gap-4 text-left">
                  <div className="bg-white/20 p-3 rounded-lg backdrop-blur-md border border-white/20">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-lg font-medium">{feature.label}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="flex items-center justify-center bg-background px-4 py-8">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Connexion</h2>
            <p className="text-muted-foreground">
              Accédez à votre compte Creaprint
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="votre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Mot de passe
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="h-11"
              />
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive text-destructive text-sm p-3 rounded-lg">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-11 text-base"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Connexion...
                </>
              ) : (
                'Se connecter'
              )}
            </Button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-background text-muted-foreground">Ou</span>
              </div>
            </div>

            <div className="text-center space-y-4">
              <p className="text-sm text-muted-foreground">
                Pas de compte?{' '}
                <Link
                  href="/auth/register"
                  className="text-primary hover:underline font-semibold"
                >
                  S'inscrire
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
