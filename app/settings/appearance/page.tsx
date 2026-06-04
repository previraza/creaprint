'use client'

import { useTheme } from 'next-themes'
import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Sun, Moon, Monitor, Loader2 } from 'lucide-react'

export default function AppearancePage() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [language, setLanguage] = useState('fr')
  const [reduceMotion, setReduceMotion] = useState(false)
  const [highContrast, setHighContrast] = useState(false)
  const [saved, setSaved] = useState(false)

  // Load preferences on mount
  useEffect(() => {
    setMounted(true)
    loadPreferences()
  }, [])

  const loadPreferences = async () => {
    try {
      const res = await fetch('/api/users/preferences')
      if (res.ok) {
        const data = await res.json()
        if (data.preferences) {
          setTheme(data.preferences.theme)
          setLanguage(data.preferences.language)
          setReduceMotion(data.preferences.reduceMotion)
          setHighContrast(data.preferences.highContrast)
          applyAccessibilitySettings(data.preferences.reduceMotion, data.preferences.highContrast)
        }
      }
    } catch (error) {
      console.error('Error loading preferences:', error)
    }
  }

  const applyAccessibilitySettings = (reduce: boolean, contrast: boolean) => {
    const html = document.documentElement

    if (reduce) {
      html.style.setProperty('--motion-duration', '0s')
      html.classList.add('reduce-motion')
    } else {
      html.style.setProperty('--motion-duration', '300ms')
      html.classList.remove('reduce-motion')
    }

    if (contrast) {
      html.classList.add('high-contrast')
    } else {
      html.classList.remove('high-contrast')
    }
  }

  const handleThemeChange = async (newTheme: string) => {
    setTheme(newTheme)
    setLoading(true)
    try {
      await fetch('/api/users/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme: newTheme }),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (error) {
      console.error('Error saving theme:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLanguageChange = async (newLanguage: string) => {
    setLanguage(newLanguage)
    setLoading(true)
    try {
      await fetch('/api/users/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: newLanguage }),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (error) {
      console.error('Error saving language:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAccessibilityChange = async (type: 'reduceMotion' | 'highContrast', value: boolean) => {
    if (type === 'reduceMotion') {
      setReduceMotion(value)
    } else {
      setHighContrast(value)
    }

    setLoading(true)
    try {
      await fetch('/api/users/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          [type]: value,
        }),
      })

      applyAccessibilitySettings(
        type === 'reduceMotion' ? value : reduceMotion,
        type === 'highContrast' ? value : highContrast
      )

      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (error) {
      console.error('Error saving accessibility settings:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) {
    return null
  }

  const themes = [
    {
      value: 'light',
      label: 'Clair',
      icon: Sun,
      description: 'Fond blanc avec texte sombre',
    },
    {
      value: 'dark',
      label: 'Sombre',
      icon: Moon,
      description: 'Fond sombre avec texte clair',
    },
    {
      value: 'system',
      label: 'Système',
      icon: Monitor,
      description: 'Suivre les paramètres du système',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Save notification */}
      {saved && (
        <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 text-green-900 dark:text-green-100 text-sm p-3 rounded-lg">
          ✓ Préférences sauvegardées avec succès
        </div>
      )}

      {/* Theme Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Thème</CardTitle>
          <CardDescription>
            Personnalisez l'apparence de l'application
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {themes.map((t) => {
              const Icon = t.icon
              return (
                <button
                  key={t.value}
                  onClick={() => handleThemeChange(t.value)}
                  disabled={loading}
                  className={`p-4 rounded-lg border-2 transition text-left ${
                    theme === t.value
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <Icon className="w-5 h-5" />
                    <span className="font-semibold">{t.label}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{t.description}</p>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Language Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Langue</CardTitle>
          <CardDescription>
            Choisissez votre langue préférée
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Langue de l'interface</label>
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                disabled={loading}
                className="w-full mt-2 p-2 border rounded-md bg-background"
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
              <p className="text-xs text-muted-foreground mt-2">
                (Le changement de langue sera appliqué lors du prochain rechargement)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Accessibility */}
      <Card>
        <CardHeader>
          <CardTitle>Accessibilité</CardTitle>
          <CardDescription>
            Options d'accessibilité pour une meilleure expérience
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Réduire les animations</p>
              <p className="text-sm text-muted-foreground">Désactiver les animations fluides</p>
            </div>
            <input
              type="checkbox"
              checked={reduceMotion}
              onChange={(e) => handleAccessibilityChange('reduceMotion', e.target.checked)}
              disabled={loading}
              className="w-4 h-4 cursor-pointer"
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Augmenter le contraste</p>
              <p className="text-sm text-muted-foreground">Améliorer la lisibilité du texte</p>
            </div>
            <input
              type="checkbox"
              checked={highContrast}
              onChange={(e) => handleAccessibilityChange('highContrast', e.target.checked)}
              disabled={loading}
              className="w-4 h-4 cursor-pointer"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
