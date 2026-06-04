'use client'

import { useState } from 'react'
import { useEditorStore } from '@/lib/editor-store'
import { Button } from '@/components/ui/button'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { RotateCcw, Plus, Copy, Trash2, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { documentFormats } from '@/lib/templates'
import { PageConfigPanel } from './page-config-panel'

export function PageNavigator() {
  const [showConfigPanel, setShowConfigPanel] = useState(false)
  const {
    currentTemplate,
    currentSideIndex,
    currentPanelIndex,
    setCurrentSide,
    setCurrentPanel,
    isMultiPageMode,
    addPage,
    duplicatePage,
    deletePage,
  } = useEditorStore()

  const multiPageMode = isMultiPageMode()

  if (!currentTemplate) return null

  const formatConfig = documentFormats.find(f => f.id === currentTemplate.format) || documentFormats[0]
  const panelWidth = formatConfig.panelWidth
  const panelHeight = formatConfig.panelHeight

  return (
    <TooltipProvider>
    <div className="h-44 bg-card border-t border-border flex flex-col flex-shrink-0">
      {/* Side toggle */}
      <div className="flex items-center justify-center gap-2 py-2 border-b border-border">
        <span className="text-xs text-muted-foreground mr-2">{multiPageMode ? 'Page:' : 'Face:'}</span>
        {currentTemplate.sides.map((side, index) => (
          <Button
            key={side.id}
            variant={currentSideIndex === index ? "default" : "outline"}
            size="sm"
            onClick={() => setCurrentSide(index)}
            className="text-xs"
          >
            {side.name}
          </Button>
        ))}

        <div className="w-px h-6 bg-border mx-2" />

        {/* Config button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setShowConfigPanel(true)}
            >
              <Settings className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Configurer cette page</TooltipContent>
        </Tooltip>

        {/* Multi-page mode buttons */}
        {multiPageMode && (
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={addPage}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Ajouter une page</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => duplicatePage(currentSideIndex)}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Dupliquer cette page</TooltipContent>
            </Tooltip>
            {currentTemplate.sides.length > 1 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                    onClick={() => deletePage(currentSideIndex)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Supprimer cette page</TooltipContent>
              </Tooltip>
            )}
          </>
        )}

        {/* Flip button for recto-verso mode */}
        {!multiPageMode && currentTemplate.sides.length > 1 && (
          <Button
            variant="ghost"
            size="icon"
            className="ml-2"
            onClick={() => setCurrentSide(currentSideIndex === 0 ? 1 : 0)}
            title="Retourner le depliant"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Panel thumbnails */}
      <ScrollArea className="flex-1 px-4">
        <div className="flex gap-4 py-3 justify-center">
          {currentTemplate.sides.map((side, sideIndex) => (
            <div key={side.id} className="flex flex-col items-center gap-1 group relative">
              <span className="text-[10px] text-muted-foreground font-medium">
                {side.name}
              </span>
              <div 
                className={cn(
                  "flex rounded-lg overflow-hidden shadow-md transition-all relative",
                  currentSideIndex === sideIndex && "ring-2 ring-primary"
                )}
              >
                {side.panels.map((panel, panelIndex) => (
                  <div
                    key={panel.id}
                    className={cn(
                      "relative cursor-pointer transition-all border-r last:border-r-0 border-gray-200",
                      currentSideIndex === sideIndex && currentPanelIndex === panelIndex && "ring-2 ring-secondary ring-inset"
                    )}
                    style={{ 
                      width: panelWidth * 0.12,
                      height: panelHeight * 0.12,
                      backgroundColor: panel.backgroundColor 
                    }}
                    onClick={() => setCurrentPanel(sideIndex, panelIndex)}
                  >
                    {/* Mini preview of elements */}
                    <div 
                      className="absolute inset-0 overflow-hidden"
                      style={{ transform: 'scale(0.12)', transformOrigin: 'top left' }}
                    >
                      <div style={{ width: panelWidth, height: panelHeight }}>
                        {panel.elements.slice(0, 5).map((element) => (
                          <div
                            key={element.id}
                            className="absolute"
                            style={{
                              left: element.x,
                              top: element.y,
                              width: element.width,
                              height: element.height,
                              backgroundColor: element.type === 'shape' ? element.backgroundColor : undefined,
                              borderRadius: element.borderRadius,
                              fontSize: element.fontSize ? element.fontSize * 0.8 : undefined,
                              fontWeight: element.fontWeight,
                              color: element.color,
                              overflow: 'hidden',
                            }}
                          >
                            {element.type === 'text' && (
                              <span style={{ fontSize: element.fontSize }}>{element.content}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Panel number */}
                    <div className="absolute bottom-0.5 right-0.5 text-[6px] bg-black/50 text-white px-1 rounded">
                      {panelIndex + 1}
                    </div>
                  </div>
                ))}
                
                {/* Quick actions overlay for multi-page mode */}
                {multiPageMode && (
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 rounded-lg">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          className="p-1.5 bg-white/20 hover:bg-white/30 rounded text-white"
                          onClick={(e) => {
                            e.stopPropagation()
                            duplicatePage(sideIndex)
                          }}
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top">Dupliquer</TooltipContent>
                    </Tooltip>
                    {currentTemplate.sides.length > 1 && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            className="p-1.5 bg-destructive/80 hover:bg-destructive rounded text-white"
                            onClick={(e) => {
                              e.stopPropagation()
                              deletePage(sideIndex)
                            }}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top">Supprimer</TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
      
      {/* Current panel info */}
      <div className="text-center py-1 border-t border-border bg-muted/30">
        <span className="text-xs text-muted-foreground">
          {currentTemplate.sides[currentSideIndex].name} - Volet {currentPanelIndex + 1}: {' '}
          <span className="font-medium text-foreground">
            {currentTemplate.sides[currentSideIndex].panels[currentPanelIndex].name}
          </span>
        </span>
      </div>

      {/* Page Config Panel */}
      <PageConfigPanel open={showConfigPanel} onOpenChange={setShowConfigPanel} />
    </div>
    </TooltipProvider>
  )
}
