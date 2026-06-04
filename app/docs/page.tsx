'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'
import {
  Book,
  Video,
  HelpCircle,
  MessageSquare,
  ExternalLink,
} from 'lucide-react'

export default function DocsPage() {
  const resources = [
    {
      icon: Book,
      title: 'Getting Started',
      description: 'Apprenez les bases de Creaprint en quelques minutes',
      href: '#',
    },
    {
      icon: Video,
      title: 'Tutoriels vidéo',
      description: 'Regardez des tutoriels pas à pas pour maîtriser l\'éditeur',
      href: '#',
    },
    {
      icon: HelpCircle,
      title: 'FAQ',
      description: 'Questions fréquemment posées et réponses',
      href: '#',
    },
    {
      icon: MessageSquare,
      title: 'Support',
      description: 'Contactez notre équipe pour obtenir de l\'aide',
      href: '#',
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-4">Documentation</h1>
          <p className="text-xl text-muted-foreground">
            Tout ce que vous devez savoir pour utiliser Creaprint
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {resources.map((resource) => {
            const Icon = resource.icon
            return (
              <Link key={resource.title} href={resource.href}>
                <div className="p-6 border rounded-lg hover:border-primary hover:shadow-md transition cursor-pointer h-full">
                  <Icon className="w-8 h-8 mb-4 text-primary" />
                  <h3 className="text-lg font-semibold mb-2">{resource.title}</h3>
                  <p className="text-muted-foreground mb-4">{resource.description}</p>
                  <div className="flex items-center text-primary">
                    <span className="text-sm">En savoir plus</span>
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* Contact section */}
        <div className="mt-16 bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Vous n'avez pas trouvé votre réponse ?</h2>
          <p className="text-muted-foreground mb-6">
            Notre équipe de support est disponible 24/7 pour vous aider
          </p>
          <Button>Contactez le support</Button>
        </div>
      </div>
    </div>
  )
}
