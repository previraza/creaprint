'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart3, Users, TrendingUp, Activity } from 'lucide-react'

export default function AdminDashboard() {
  const stats = [
    {
      label: 'Utilisateurs totaux',
      value: '1,234',
      icon: Users,
      trend: '+12% ce mois',
      color: 'bg-blue-500',
    },
    {
      label: 'Abonnements actifs',
      value: '856',
      icon: TrendingUp,
      trend: '+8% ce mois',
      color: 'bg-green-500',
    },
    {
      label: 'Revenus MRR',
      value: '€8,560',
      icon: Activity,
      trend: '+15% ce mois',
      color: 'bg-purple-500',
    },
    {
      label: 'Taux de rétention',
      value: '92%',
      icon: BarChart3,
      trend: '+2% ce mois',
      color: 'bg-orange-500',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">Tableau de bord</h1>
        <p className="text-muted-foreground">Bienvenue sur le panneau d'administration Creaprint</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon
          return (
            <Card key={idx}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                <div className={`${stat.color} p-2 rounded-lg text-white`}>
                  <Icon className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{stat.trend}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Activité récente</CardTitle>
          <CardDescription>Dernières actions sur la plateforme</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Les données d'activité récente seront affichées ici
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
