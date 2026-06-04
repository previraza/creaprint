'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth-client'
import { Mail, Lock, User, Loader2, Star, Lightbulb, Rocket, Crown } from 'lucide-react'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      return
    }

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères')
      return
    }

    setLoading(true)

    try {
      await authClient.signUp.email({
        name,
        email,
        password,
      })
      router.push('/')
    } catch (err: any) {
      setError(err.message || 'Failed to sign up')
    } finally {
      setLoading(false)
    }
  }

  const benefits = [
    { icon: Star, label: 'Accès gratuit' },
    { icon: Lightbulb, label: 'Outils avancés' },
    { icon: Rocket, label: 'Templates illimités' },
    { icon: Crown, label: 'Support premium' },
  ]

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 gap-0">
      {/* Left side - Benefits */}
      <div className="hidden lg:flex items-center justify-center bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 relative overflow-hidden p-8">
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
          <h1 className="text-4xl font-bold mb-6">Commencez maintenant</h1>
          <p className="text-xl mb-12 text-white/90">
            Créez votre compte et explorez toutes les possibilités
          </p>

          <div className="space-y-6">
            {benefits.map((benefit, idx) => {
              const Icon = benefit.icon
              return (
                <div key={idx} className="flex items-center gap-4 text-left">
                  <div className="bg-white/20 p-3 rounded-lg backdrop-blur-md border border-white/20">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-lg font-medium">{benefit.label}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Right side - Register form */}
      <div className="flex items-center justify-center bg-background px-4 py-8">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">S&apos;inscrire</h2>
            <p className="text-muted-foreground">
              Créez votre compte Creaprint gratuit
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Nom complet
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Jean Dupont"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
                className="h-11"
              />
            </div>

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
              <p className="text-xs text-muted-foreground">
                Au moins 8 caractères
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Confirmer le mot de passe
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
                  Inscription...
                </>
              ) : (
                "S'inscrire"
              )}
            </Button>

            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Vous avez déjà un compte?{' '}
                <Link
                  href="/auth/login"
                  className="text-primary hover:underline font-semibold"
                >
                  Se connecter
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
