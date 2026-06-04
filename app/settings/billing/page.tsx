'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useSession } from '@/lib/auth-client'
import { Check, Loader2 } from 'lucide-react'

const plans = [
  {
    id: 'free',
    name: 'Gratuit',
    price: 0,
    description: 'Parfait pour commencer',
    features: [
      '5 projets max',
      'Accès à la galerie de templates',
      'Export PDF basique',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 9.99,
    description: 'Pour les créatifs sérieux',
    features: [
      'Projets illimités',
      'Tous les templates',
      'Export PDF & PNG haute qualité',
      'Sauvegarde cloud illimitée',
      'Support prioritaire',
    ],
  },
  {
    id: 'team',
    name: 'Équipe',
    price: 29.99,
    description: 'Pour les collaborations',
    features: [
      'Tout de Pro',
      'Collaborateurs illimités',
      'Permissions granulaires',
      'Historique versionné',
      'API d\'accès',
    ],
  },
]

export default function BillingPage() {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(false)
  const [currentPlan, setCurrentPlan] = useState('free')

  useEffect(() => {
    // Fetch current plan from database
    // setCurrentPlan(session?.user?.subscription?.plan || 'free')
  }, [session])

  const handleUpgrade = async (planId: string) => {
    setLoading(true)
    try {
      // Create Stripe checkout session
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      })
      const { url } = await response.json()
      // Redirect to Stripe Checkout
      if (typeof window !== 'undefined' && url) {
        window.location.href = url
      }
    } catch (error) {
      console.error('Error upgrading plan:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle>Plan actuel</CardTitle>
          <CardDescription>
            Vous êtes actuellement sur le plan {plans.find((p) => p.id === currentPlan)?.name}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold">
                ${plans.find((p) => p.id === currentPlan)?.price}/mois
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Renouvellement automatique le 15 du mois prochain
              </p>
            </div>
            <Button variant="outline">Gérer l&apos;abonnement</Button>
          </div>
        </CardContent>
      </Card>

      {/* Plans */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Choisir un plan</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={
                plan.id === currentPlan
                  ? 'border-primary shadow-lg'
                  : 'border-border'
              }
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription className="mt-2">
                      {plan.description}
                    </CardDescription>
                  </div>
                  {plan.id === currentPlan && (
                    <Badge>Actuel</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <p className="text-3xl font-bold">
                    ${plan.price}
                    <span className="text-lg text-muted-foreground font-normal">
                      /mois
                    </span>
                  </p>
                </div>

                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                {plan.id !== currentPlan && (
                  <Button
                    className="w-full"
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Traitement...
                      </>
                    ) : (
                      'Changer de plan'
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Invoices */}
      <Card>
        <CardHeader>
          <CardTitle>Factures</CardTitle>
          <CardDescription>
            Historique de vos paiements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Aucune facture pour le moment
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
