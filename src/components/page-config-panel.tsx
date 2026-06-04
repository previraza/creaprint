'use client'

import { useEditorStore } from '@/lib/editor-store'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Settings } from 'lucide-react'
import type { PageConfig } from '@/lib/editor-store'

interface PageConfigPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PageConfigPanel({ open, onOpenChange }: PageConfigPanelProps) {
  const {
    currentTemplate,
    currentSideIndex,
    pageConfigs,
    updatePageConfig,
  } = useEditorStore()

  if (!currentTemplate) return null

  const currentSide = currentTemplate.sides[currentSideIndex]
  const sideId = currentSide.id
  const config: PageConfig = pageConfigs[sideId] || {}

  const handleConfigChange = (updates: Partial<PageConfig>) => {
    updatePageConfig(sideId, updates)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Configuration de {currentSide.name}
          </DialogTitle>
          <DialogDescription>
            Personnalisez les paramètres de cette page/face
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="general">Général</TabsTrigger>
            <TabsTrigger value="slideshow">Slideshow</TabsTrigger>
            <TabsTrigger value="style">Style</TabsTrigger>
            <TabsTrigger value="advanced">Avancé</TabsTrigger>
          </TabsList>

          {/* General Tab */}
          <TabsContent value="general" className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="page-name">Nom de la page</Label>
              <Input
                id="page-name"
                placeholder="Ex: Couverture, Page 1..."
                value={config.name || currentSide.name}
                onChange={(e) => handleConfigChange({ name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="orientation">Orientation</Label>
              <Select
                value={config.orientation || 'portrait'}
                onValueChange={(value) =>
                  handleConfigChange({ orientation: value as 'portrait' | 'landscape' })
                }
              >
                <SelectTrigger id="orientation">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="portrait">Portrait</SelectItem>
                  <SelectItem value="landscape">Paysage</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bg-color">Couleur de fond</Label>
              <div className="flex gap-2">
                <Input
                  id="bg-color"
                  type="color"
                  value={config.backgroundColor || '#FFFFFF'}
                  onChange={(e) =>
                    handleConfigChange({ backgroundColor: e.target.value })
                  }
                  className="w-20 h-10"
                />
                <Input
                  type="text"
                  placeholder="#FFFFFF"
                  value={config.backgroundColor || '#FFFFFF'}
                  onChange={(e) =>
                    handleConfigChange({ backgroundColor: e.target.value })
                  }
                  className="flex-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bg-opacity">Opacité de fond: {(config.backgroundOpacity ?? 100)}%</Label>
              <Slider
                id="bg-opacity"
                min={0}
                max={100}
                step={5}
                value={[config.backgroundOpacity ?? 100]}
                onValueChange={(value) =>
                  handleConfigChange({ backgroundOpacity: value[0] })
                }
              />
            </div>
          </TabsContent>

          {/* Slideshow Tab */}
          <TabsContent value="slideshow" className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="duration">
                Durée (secondes): {config.duration ?? 5}s
              </Label>
              <Slider
                id="duration"
                min={1}
                max={30}
                step={0.5}
                value={[config.duration ?? 5]}
                onValueChange={(value) =>
                  handleConfigChange({ duration: value[0] })
                }
              />
              <p className="text-xs text-muted-foreground">
                Durée d&apos;affichage de cette page en mode diaporama
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="transition">Type de transition</Label>
              <Select
                value={config.transition || 'fade'}
                onValueChange={(value) =>
                  handleConfigChange({
                    transition: value as 'none' | 'fade' | 'slide' | 'zoom',
                  })
                }
              >
                <SelectTrigger id="transition">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Aucune</SelectItem>
                  <SelectItem value="fade">Fondu</SelectItem>
                  <SelectItem value="slide">Glissement</SelectItem>
                  <SelectItem value="zoom">Zoom</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Animation lors du passage à la prochaine page
              </p>
            </div>
          </TabsContent>

          {/* Style Tab */}
          <TabsContent value="style" className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="border-radius">
                Coins arrondis: {config.borderRadius ?? 0}px
              </Label>
              <Slider
                id="border-radius"
                min={0}
                max={50}
                step={1}
                value={[config.borderRadius ?? 0]}
                onValueChange={(value) =>
                  handleConfigChange({ borderRadius: value[0] })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="padding">
                Espacement interne: {config.padding ?? 0}px
              </Label>
              <Slider
                id="padding"
                min={0}
                max={50}
                step={1}
                value={[config.padding ?? 0]}
                onValueChange={(value) =>
                  handleConfigChange({ padding: value[0] })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="shadow">Ombre</Label>
              <Select
                value={config.shadow || 'none'}
                onValueChange={(value) =>
                  handleConfigChange({
                    shadow: value as 'none' | 'sm' | 'md' | 'lg' | 'xl',
                  })
                }
              >
                <SelectTrigger id="shadow">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Aucune</SelectItem>
                  <SelectItem value="sm">Petite</SelectItem>
                  <SelectItem value="md">Moyenne</SelectItem>
                  <SelectItem value="lg">Grande</SelectItem>
                  <SelectItem value="xl">Très grande</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="border-color">Couleur de bordure</Label>
              <div className="flex gap-2">
                <Input
                  id="border-color"
                  type="color"
                  value={config.borderColor || '#000000'}
                  onChange={(e) =>
                    handleConfigChange({ borderColor: e.target.value })
                  }
                  className="w-20 h-10"
                />
                <Input
                  type="text"
                  placeholder="#000000"
                  value={config.borderColor || '#000000'}
                  onChange={(e) =>
                    handleConfigChange({ borderColor: e.target.value })
                  }
                  className="flex-1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="border-width">
                Épaisseur de bordure: {config.borderWidth ?? 0}px
              </Label>
              <Slider
                id="border-width"
                min={0}
                max={10}
                step={0.5}
                value={[config.borderWidth ?? 0]}
                onValueChange={(value) =>
                  handleConfigChange({ borderWidth: value[0] })
                }
              />
            </div>
          </TabsContent>

          {/* Advanced Tab */}
          <TabsContent value="advanced" className="space-y-6 py-4">
            <div className="rounded-lg bg-muted p-4 space-y-4">
              <h4 className="font-medium">Dimensions personnalisées</h4>
              <p className="text-xs text-muted-foreground">
                Laissez vide pour utiliser les dimensions du format
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="custom-width">Largeur (px)</Label>
                  <Input
                    id="custom-width"
                    type="number"
                    placeholder="Auto"
                    value={config.customWidth ?? ''}
                    onChange={(e) =>
                      handleConfigChange({
                        customWidth: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="custom-height">Hauteur (px)</Label>
                  <Input
                    id="custom-height"
                    type="number"
                    placeholder="Auto"
                    value={config.customHeight ?? ''}
                    onChange={(e) =>
                      handleConfigChange({
                        customHeight: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-blue-50 dark:bg-blue-950 p-4">
              <p className="text-sm text-blue-900 dark:text-blue-100">
                💡 Astuce: Les configurations de page sont sauvegardées automatiquement dans l&apos;historique.
              </p>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Fermer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
