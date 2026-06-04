'use client'

import { useState } from 'react'
import { useEditorStore, type ViewMode } from '@/lib/editor-store'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { SlideshowPreview } from './slideshow-preview'
import { 
  Undo2, 
  Redo2, 
  Type, 
  Square, 
  Image, 
  Download,
  ArrowLeft,
  Plus,
  Minus,
  Save,
  Share2,
  RotateCcw,
  Layers,
  LayoutGrid,
  Grid2X2,
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  ChevronsDown,
  PanelBottom,
  Play,
} from 'lucide-react'
import type { BrochureElement } from '@/lib/templates'

interface EditorToolbarProps {
  onBack: () => void
  onExport: () => void
  showPageNavigator: boolean
  onTogglePageNavigator: () => void
}

export function EditorToolbar({ onBack, onExport, showPageNavigator, onTogglePageNavigator }: EditorToolbarProps) {
  const [showSlideshowPreview, setShowSlideshowPreview] = useState(false)
  const {
    currentTemplate,
    currentSideIndex,
    currentPanelIndex,
    selectedElementId,
    zoom,
    setZoom,
    addElement,
    undo,
    redo,
    history,
    historyIndex,
    setCurrentSide,
    viewMode,
    setViewMode,
    showLayersPanel,
    setShowLayersPanel,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    isMultiPageMode,
    saveProject,
    isSaving,
    projectId,
  } = useEditorStore()

  const multiPageMode = isMultiPageMode()

  const canUndo = historyIndex > 0
  const canRedo = historyIndex < history.length - 1

  const handleAddText = () => {
    const newElement: BrochureElement = {
      id: `text-${Date.now()}`,
      type: 'text',
      x: 50,
      y: 50,
      width: 200,
      height: 40,
      content: 'Nouveau texte',
      fontSize: 24,
      fontWeight: 'normal',
      color: currentTemplate?.primaryColor || '#000000',
      textAlign: 'left',
    }
    addElement(currentSideIndex, currentPanelIndex, newElement)
  }

  const handleAddShape = () => {
    const newElement: BrochureElement = {
      id: `shape-${Date.now()}`,
      type: 'shape',
      x: 100,
      y: 100,
      width: 100,
      height: 100,
      backgroundColor: currentTemplate?.secondaryColor || '#FBBF24',
      borderRadius: 0,
    }
    addElement(currentSideIndex, currentPanelIndex, newElement)
  }

  const handleAddImage = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (event) => {
          const newElement: BrochureElement = {
            id: `image-${Date.now()}`,
            type: 'image',
            x: 50,
            y: 50,
            width: 150,
            height: 150,
            imageUrl: event.target?.result as string,
            borderRadius: 0,
          }
          addElement(currentSideIndex, currentPanelIndex, newElement)
        }
        reader.readAsDataURL(file)
      }
    }
    input.click()
  }

  return (
    <TooltipProvider>
      <div className="h-14 bg-card border-b border-border flex items-center px-4 gap-2">
        {/* Back Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Retour aux modeles</TooltipContent>
        </Tooltip>

        <Separator orientation="vertical" className="h-8" />

        {/* Undo/Redo */}
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo}>
                <Undo2 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Annuler (Ctrl+Z)</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo}>
                <Redo2 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Retablir (Ctrl+Y)</TooltipContent>
          </Tooltip>
        </div>

        <Separator orientation="vertical" className="h-8" />

        {/* Add Elements */}
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={handleAddText}>
                <Type className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Ajouter du texte</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={handleAddShape}>
                <Square className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Ajouter une forme</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={handleAddImage}>
                <Image className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Ajouter une image</TooltipContent>
          </Tooltip>
        </div>

        <Separator orientation="vertical" className="h-8" />

        {/* Flip Side - only in recto-verso mode */}
        {!multiPageMode && currentTemplate && currentTemplate.sides.length > 1 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2"
                onClick={() => setCurrentSide(currentSideIndex === 0 ? 1 : 0)}
              >
                <RotateCcw className="w-4 h-4" />
                {currentSideIndex === 0 ? 'Verso' : 'Recto'}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Retourner le depliant</TooltipContent>
          </Tooltip>
        )}

        {/* Play Slideshow - only in multi-page mode */}
        {multiPageMode && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="default" 
                size="sm" 
                className="gap-2"
                onClick={() => setShowSlideshowPreview(true)}
              >
                <Play className="w-4 h-4" />
                Diaporama
              </Button>
            </TooltipTrigger>
            <TooltipContent>Lancer la previsualisation du diaporama</TooltipContent>
          </Tooltip>
        )}

        <Separator orientation="vertical" className="h-8" />

        {/* View Mode Toggle */}
        <ToggleGroup type="single" value={viewMode} onValueChange={(value) => value && setViewMode(value as ViewMode)}>
          <Tooltip>
            <TooltipTrigger asChild>
              <ToggleGroupItem value="grouped" aria-label="Vue groupee" className="h-8 w-8 p-0">
                <LayoutGrid className="w-4 h-4" />
              </ToggleGroupItem>
            </TooltipTrigger>
            <TooltipContent>Vue groupee (tous les volets)</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <ToggleGroupItem value="individual" aria-label="Vue individuelle" className="h-8 w-8 p-0">
                <Grid2X2 className="w-4 h-4" />
              </ToggleGroupItem>
            </TooltipTrigger>
            <TooltipContent>Vue individuelle (volet actif)</TooltipContent>
          </Tooltip>
        </ToggleGroup>

        <Separator orientation="vertical" className="h-8" />

        {/* Layer Controls */}
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant={showLayersPanel ? "default" : "ghost"} 
                size="icon"
                onClick={() => setShowLayersPanel(!showLayersPanel)}
              >
                <Layers className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Panneau des calques</TooltipContent>
          </Tooltip>

          {selectedElementId && (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => bringToFront(currentSideIndex, currentPanelIndex, selectedElementId)}>
                    <ChevronsUp className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Premier plan</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => bringForward(currentSideIndex, currentPanelIndex, selectedElementId)}>
                    <ChevronUp className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Avancer</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => sendBackward(currentSideIndex, currentPanelIndex, selectedElementId)}>
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Reculer</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => sendToBack(currentSideIndex, currentPanelIndex, selectedElementId)}>
                    <ChevronsDown className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Arriere-plan</TooltipContent>
              </Tooltip>
            </>
          )}
        </div>

        <Separator orientation="vertical" className="h-8" />

        {/* Zoom Controls */}
        <div className="flex items-center gap-1 bg-muted rounded-lg px-2">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8"
            onClick={() => setZoom(Math.max(25, zoom - 10))}
          >
            <Minus className="w-4 h-4" />
          </Button>
          <span className="text-sm font-medium w-14 text-center">{zoom}%</span>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8"
            onClick={() => setZoom(Math.min(500, zoom + 10))}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Template Name & Current Side */}
        <div className="text-right mr-4">
          <span className="text-sm font-medium block">{currentTemplate?.name}</span>
          <span className="text-xs text-muted-foreground">
            {currentTemplate?.sides[currentSideIndex].name} - Volet {currentPanelIndex + 1}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Share2 className="w-4 h-4" />
                Partager
              </Button>
            </TooltipTrigger>
            <TooltipContent>Partager le depliant</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant={showPageNavigator ? "default" : "ghost"} 
                size="icon"
                onClick={onTogglePageNavigator}
              >
                <PanelBottom className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {showPageNavigator ? 'Masquer le panneau de navigation' : 'Afficher le panneau de navigation'}
            </TooltipContent>
          </Tooltip>

          <Button
            onClick={async () => {
              const name = prompt('Nom du projet:', currentTemplate?.name || 'Nouveau projet')
              if (name) {
                const id = await saveProject(name)
                if (id) {
                  alert('Projet sauvegardé!')
                }
              }
            }}
            disabled={isSaving || !currentTemplate}
            className="gap-2"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : projectId ? 'Mise à jour' : 'Sauvegarder'}
          </Button>

          <Button onClick={onExport} className="gap-2">
            <Download className="w-4 h-4" />
            Exporter
          </Button>
        </div>
      </div>

      {/* Slideshow Preview Dialog */}
      <SlideshowPreview
        open={showSlideshowPreview}
        onOpenChange={setShowSlideshowPreview}
      />
    </TooltipProvider>
  )
}
