'use client'

import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { User, CreditCard, Building2, LogOut, Home, Palette, Bell, Lock } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface SettingsLayoutProps {
  children: React.ReactNode
}

export default function SettingsLayout({ children }: SettingsLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await authClient.signOut()
    router.push('/')
  }

  const mainNavItems = [
    {
      href: '/',
      label: 'Accueil',
      icon: Home,
      external: true,
    },
  ]

  const settingsNavItems = [
    {
      href: '/settings',
      label: 'Profil',
      icon: User,
      active: pathname === '/settings',
    },
    {
      href: '/settings/appearance',
      label: 'Apparence',
      icon: Palette,
      active: pathname === '/settings/appearance',
    },
    {
      href: '/settings/notifications',
      label: 'Notifications',
      icon: Bell,
      active: pathname === '/settings/notifications',
    },
    {
      href: '/settings/security',
      label: 'Sécurité',
      icon: Lock,
      active: pathname === '/settings/security',
    },
    {
      href: '/settings/billing',
      label: 'Facturation',
      icon: CreditCard,
      active: pathname === '/settings/billing',
    },
    {
      href: '/settings/organization',
      label: 'Organisation',
      icon: Building2,
      active: pathname === '/settings/organization',
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-lg font-bold hover:opacity-80 transition">
              Creaprint
            </Link>
            <div className="hidden sm:flex items-center gap-2 text-muted-foreground text-sm">
              <span>/</span>
              <span>Paramètres</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2">
                <Home className="w-4 h-4" />
                Accueil
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              Déconnexion
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <nav className="space-y-4 md:col-span-1">
            {/* Navigation principale */}
            <div className="space-y-1">
              {mainNavItems.map((item) => {
                const Icon = item.icon
                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3"
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </Button>
                  </Link>
                )
              })}
            </div>

            <div className="border-t pt-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Paramètres
              </p>
              <div className="space-y-1">
                {settingsNavItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <Button
                      key={item.href}
                      variant={item.active ? 'default' : 'ghost'}
                      className={cn(
                        'w-full justify-start gap-3',
                        item.active && 'bg-primary text-primary-foreground'
                      )}
                      onClick={() => router.push(item.href)}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </Button>
                  )
                })}
              </div>
            </div>
          </nav>

          {/* Main Content */}
          <div className="md:col-span-3">{children}</div>
        </div>
      </div>
    </div>
  )
}
