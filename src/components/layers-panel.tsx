'use client'

import { useEditorStore } from '@/lib/editor-store'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import {
  Layers,
  Type,
  Square,
  Image as ImageIcon,
  Sparkles,
  Star,
  X,
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  ChevronsDown,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Copy,
  GripVertical,
} from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

const elementTypeIcons: Record<string, typeof Type> = {
  text: Type,
  shape: Square,
  image: ImageIcon,
  icon: Star,
  decorative: Sparkles,
  'clip-path': Square,
  freehand: Sparkles,
}

export function LayersPanel() {
  const {
    currentTemplate,
    currentSideIndex,
    currentPanelIndex,
    selectedElementId,
    selectElement,
    showLayersPanel,
    setShowLayersPanel,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    deleteElement,
    duplicateElement,
  } = useEditorStore()

  if (!currentTemplate || !showLayersPanel) return null

  const currentSide = currentTemplate.sides[currentSideIndex]
  const currentPanel = currentSide.panels[currentPanelIndex]
  
  // Sort elements by zIndex (highest first for visual hierarchy)
  const sortedElements = [...currentPanel.elements].sort((a, b) => (b.zIndex || 1) - (a.zIndex || 1))

  const getElementLabel = (element: typeof currentPanel.elements[0]) => {
    if (element.type === 'text' && element.content) {
      return element.content.substring(0, 20) + (element.content.length > 20 ? '...' : '')
    }
    if (element.type === 'icon' && element.iconName) {
      return element.iconName
    }
    if (element.type === 'decorative' && element.decorativeType) {
      return element.decorativeType.replace('-', ' ')
    }
    return element.type.charAt(0).toUpperCase() + element.type.slice(1)
  }

  return (
    <TooltipProvider>
      <div className="absolute right-4 top-4 w-72 bg-card border border-border rounded-lg shadow-xl z-50 flex flex-col max-h-[calc(100vh-200px)]">
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Calques</h3>
            <span className="text-xs text-muted-foreground">
              ({currentPanel.elements.length})
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setShowLayersPanel(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Layer Actions for Selected Element */}
        {selectedElementId && (
          <div className="p-2 border-b border-border bg-muted/30">
            <div className="flex items-center justify-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => bringToFront(currentSideIndex, currentPanelIndex, selectedElementId)}
                  >
                    <ChevronsUp className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Premier plan</TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => bringForward(currentSideIndex, currentPanelIndex, selectedElementId)}
                  >
                    <ChevronUp className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Avancer</TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => sendBackward(currentSideIndex, currentPanelIndex, selectedElementId)}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Reculer</TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => sendToBack(currentSideIndex, currentPanelIndex, selectedElementId)}
                  >
                    <ChevronsDown className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Arriere-plan</TooltipContent>
              </Tooltip>

              <Separator orientation="vertical" className="h-5 mx-1" />

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => duplicateElement(currentSideIndex, currentPanelIndex, selectedElementId)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Dupliquer</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => deleteElement(currentSideIndex, currentPanelIndex, selectedElementId)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Supprimer</TooltipContent>
              </Tooltip>
            </div>
          </div>
        )}

        {/* Elements List */}
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {sortedElements.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Aucun element</p>
                <p className="text-xs mt-1">Ajoutez des elements depuis la barre laterale</p>
              </div>
            ) : (
              sortedElements.map((element, index) => {
                const Icon = elementTypeIcons[element.type] || Square
                const isSelected = selectedElementId === element.id

                return (
                  <div
                    key={element.id}
                    className={cn(
                      "flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors group",
                      isSelected
                        ? "bg-primary/10 border border-primary"
                        : "hover:bg-muted border border-transparent"
                    )}
                    onClick={() => selectElement(element.id)}
                  >
                    <GripVertical className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    <div 
                      className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0"
                      style={{ 
                        backgroundColor: element.backgroundColor || element.color || '#e5e7eb',
                      }}
                    >
                      <Icon 
                        className="w-3 h-3" 
                        style={{ color: element.type === 'shape' ? '#fff' : (element.color || '#374151') }}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        "text-sm truncate",
                        isSelected && "font-medium"
                      )}>
                        {getElementLabel(element)}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        z: {element.zIndex || 1}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        className="p-1 hover:bg-background rounded"
                        onClick={(e) => {
                          e.stopPropagation()
                          duplicateElement(currentSideIndex, currentPanelIndex, element.id)
                        }}
                      >
                        <Copy className="w-3 h-3 text-muted-foreground" />
                      </button>
                      <button
                        className="p-1 hover:bg-background rounded"
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteElement(currentSideIndex, currentPanelIndex, element.id)
                        }}
                      >
                        <Trash2 className="w-3 h-3 text-destructive" />
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-2 border-t border-border bg-muted/30">
          <p className="text-[10px] text-muted-foreground text-center">
            {currentSide.name} - {currentPanel.name}
          </p>
        </div>
      </div>
    </TooltipProvider>
  )
}
