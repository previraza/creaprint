'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Navbar } from '@/components/navbar'
import { Button } from '@/components/ui/button'
import { FileText, LayoutGrid, Zap } from 'lucide-react'

export default function Home() {
  const router = useRouter()

  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
            {/* Hero section */}
            <div className="space-y-6">
              <h1 className="text-5xl font-bold tracking-tight">
                Créez vos dépliants en quelques minutes
              </h1>
              <p className="text-xl text-muted-foreground">
                Découvrez notre galerie de templates professionnels et personnalisez-les selon vos besoins.
              </p>
              <div className="flex gap-4">
                <Button
                  size="lg"
                  onClick={() => router.push('/templates')}
                  className="gap-2"
                >
                  <LayoutGrid className="w-5 h-5" />
                  Découvrir les templates
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => router.push('/projects')}
                  className="gap-2"
                >
                  <FileText className="w-5 h-5" />
                  Mes projets
                </Button>
              </div>
            </div>

            {/* Illustration placeholder */}
            <div className="bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg h-96 flex items-center justify-center">
              <Zap className="w-32 h-32 text-primary/30" />
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 py-12 border-t">
            <div className="space-y-3">
              <LayoutGrid className="w-8 h-8 text-primary" />
              <h3 className="text-lg font-semibold">Templates Professionnels</h3>
              <p className="text-muted-foreground">
                Choisissez parmi des dizaines de templates conçus par des designers.
              </p>
            </div>
            <div className="space-y-3">
              <FileText className="w-8 h-8 text-primary" />
              <h3 className="text-lg font-semibold">Éditeur Puissant</h3>
              <p className="text-muted-foreground">
                Personnalisez chaque détail avec notre éditeur intuitif.
              </p>
            </div>
            <div className="space-y-3">
              <Zap className="w-8 h-8 text-primary" />
              <h3 className="text-lg font-semibold">Exports Multiples</h3>
              <p className="text-muted-foreground">
                Téléchargez en PDF, PNG, ou d'autres formats.
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
