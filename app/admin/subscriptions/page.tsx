'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2 } from 'lucide-react'

interface Stats {
  totalSubscriptions: number
  activeSubscriptions: number
  canceledSubscriptions: number
  totalMRR: number
  totalARR: number
}

interface Subscription {
  id: string
  planName: string
  status: string
  monthlyPrice: number
  currentPeriodEnd: Date
}

export default function SubscriptionsPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch('/api/admin/subscriptions')
        if (!res.ok) throw new Error('Failed to fetch subscriptions')
        const data = await res.json()
        setStats(data.stats)
        setSubscriptions(data.subscriptions || [])
      } catch (error) {
        console.error('Error loading subscriptions:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // Group subscriptions by plan
  const subscriptionsByPlan = subscriptions.reduce(
    (acc, sub) => {
      const existing = acc.find((s) => s.planName === sub.planName)
      if (existing) {
        existing.count++
        existing.revenue += sub.monthlyPrice
      } else {
        acc.push({
          planName: sub.planName,
          count: 1,
          revenue: sub.monthlyPrice,
        })
      }
      return acc
    },
    [] as { planName: string; count: number; revenue: number }[]
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Abonnements</h1>
        <p className="text-muted-foreground">Suivi des abonnements et revenus</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Abonnements actifs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.activeSubscriptions || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats && stats.totalSubscriptions > 0
                ? `${Math.round(((stats.activeSubscriptions || 0) / stats.totalSubscriptions) * 100)}% du total`
                : 'N/A'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Revenus MRR</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">€{(stats?.totalMRR || 0).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Par mois</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Revenus ARR</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">€{(stats?.totalARR || 0).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Par an</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Annulés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.canceledSubscriptions || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Abonnements</p>
          </CardContent>
        </Card>
      </div>

      {/* Subscriptions by Plan */}
      <Card>
        <CardHeader>
          <CardTitle>Répartition par plan</CardTitle>
          <CardDescription>Nombre d'abonnements et revenus par plan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {subscriptionsByPlan.length > 0 ? (
              subscriptionsByPlan.map((sub) => (
                <div
                  key={sub.planName}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <p className="font-semibold capitalize">{sub.planName}</p>
                    <p className="text-sm text-muted-foreground">{sub.count} abonnement(s)</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">€{(sub.revenue / 100).toFixed(2)}/mois</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">Aucun abonnement</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Subscriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Abonnements récents</CardTitle>
          <CardDescription>Derniers abonnements créés</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold">Plan</th>
                  <th className="text-left py-3 px-4 font-semibold">Statut</th>
                  <th className="text-left py-3 px-4 font-semibold">Prix/mois</th>
                  <th className="text-left py-3 px-4 font-semibold">Fin période</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.slice(0, 10).map((sub) => (
                  <tr key={sub.id} className="border-b hover:bg-muted/50">
                    <td className="py-3 px-4 font-medium capitalize">{sub.planName}</td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={sub.status === 'active' ? 'default' : 'destructive'}
                        className="capitalize"
                      >
                        {sub.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">€{(sub.monthlyPrice / 100).toFixed(2)}</td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {sub.currentPeriodEnd
                        ? new Date(sub.currentPeriodEnd).toLocaleDateString('fr-FR')
                        : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {subscriptions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                Aucun abonnement trouvé
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
