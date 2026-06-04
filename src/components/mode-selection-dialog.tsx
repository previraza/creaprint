'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { File, Repeat, Files } from 'lucide-react'

export type PageMode = 'simple' | 'recto-verso' | 'pages'

interface ModeSelectionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onModeSelected: (mode: PageMode) => void
  formatName: string
}

export function ModeSelectionDialog({ 
  open, 
  onOpenChange, 
  onModeSelected,
  formatName 
}: ModeSelectionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Choisir le mode de pages</DialogTitle>
          <DialogDescription>
            Sélectionnez comment vous souhaitez structurer votre document {formatName}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <Button
            variant="outline"
            className="h-auto flex-col items-start p-6 gap-3 hover:border-primary"
            onClick={() => onModeSelected('simple')}
          >
            <div className="flex items-center gap-3 w-full">
              <div className="bg-primary/10 p-3 rounded-lg">
                <File className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-base">Simple (Recto uniquement)</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Une seule face, idéal pour les affiches et flyers simples
                </p>
              </div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-auto flex-col items-start p-6 gap-3 hover:border-primary"
            onClick={() => onModeSelected('recto-verso')}
          >
            <div className="flex items-center gap-3 w-full">
              <div className="bg-primary/10 p-3 rounded-lg">
                <Repeat className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-base">Recto-Verso</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Deux faces fixes (recto et verso), parfait pour les brochures pliées
                </p>
              </div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-auto flex-col items-start p-6 gap-3 hover:border-primary"
            onClick={() => onModeSelected('pages')}
          >
            <div className="flex items-center gap-3 w-full">
              <div className="bg-primary/10 p-3 rounded-lg">
                <Files className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-semibold text-base">Pages multiples</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Plusieurs pages avec possibilité d'ajouter/dupliquer, idéal pour les présentations
                </p>
              </div>
            </div>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
