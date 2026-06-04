'use client'

import { useSession, useListOrganizations, signOut } from '@/lib/auth-client'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  BarChart3,
  Users,
  CreditCard,
  LogOut,
  Settings,
  Home,
  FileText,
} from 'lucide-react'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: session, isPending } = useSession()
  const { data: organizations } = useListOrganizations()
  const router = useRouter()

  // Check if user is in system (admin) organization
  const isAdmin = organizations?.some((org) => org.slug === 'system')

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!session?.user || !isAdmin) {
    router.push('/')
    return null
  }

  const mainLinks = [
    { href: '/', label: 'Accueil', icon: Home },
    { href: '/projects', label: 'Mes projets', icon: FileText },
  ]

  const adminLinks = [
    { href: '/admin', label: 'Dashboard', icon: BarChart3 },
    { href: '/admin/users', label: 'Utilisateurs', icon: Users },
    { href: '/admin/subscriptions', label: 'Abonnements', icon: CreditCard },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        {/* Sidebar */}
        <aside className="w-64 border-r bg-card">
          <div className="p-6 border-b">
            <h1 className="text-2xl font-bold">Creaprint Admin</h1>
            <p className="text-sm text-muted-foreground mt-1">Tableau de bord administrateur</p>
          </div>

          <nav className="p-4 space-y-4">
            {/* Main navigation */}
            <div className="space-y-1">
              {mainLinks.map((link) => {
                const Icon = link.icon
                return (
                  <Link key={link.href} href={link.href}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2"
                      asChild
                    >
                      <span>
                        <Icon className="w-4 h-4" />
                        {link.label}
                      </span>
                    </Button>
                  </Link>
                )
              })}
            </div>

            {/* Admin navigation */}
            <div className="border-t pt-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Administration
              </p>
              <div className="space-y-1">
                {adminLinks.map((link) => {
                  const Icon = link.icon
                  return (
                    <Link key={link.href} href={link.href}>
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-2"
                        asChild
                      >
                        <span>
                          <Icon className="w-4 h-4" />
                          {link.label}
                        </span>
                      </Button>
                    </Link>
                  )
                })}
              </div>
            </div>
          </nav>

          <div className="absolute bottom-0 left-0 w-64 p-4 border-t bg-card space-y-2">
            <Link href="/settings">
              <Button variant="ghost" className="w-full justify-start gap-2">
                <Settings className="w-4 h-4" />
                Paramètres
              </Button>
            </Link>
            <Button
              variant="ghost"
              className="w-full justify-start gap-2 text-red-600 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
              onClick={async () => {
                await signOut({
                  fetchOptions: {
                    onSuccess: () => {
                      router.push('/')
                    },
                  },
                })
              }}
            >
              <LogOut className="w-4 h-4" />
              Déconnexion
            </Button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-auto">
          <div className="p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
