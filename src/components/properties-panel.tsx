'use client'

import { useState } from 'react'
import { useEditorStore } from '@/lib/editor-store'
import { textStylePresets } from '@/lib/templates'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { ImageUploadDialog } from './image-upload-dialog'
import { SlideshowPreview } from './slideshow-preview'
import { 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  Bold, 
  Trash2, 
  Copy,
  Palette,
  Type,
  Square,
  Layers,
  ChevronsUp,
  ChevronsDown,
  ChevronUp,
  ChevronDown,
  RotateCw,
  Image,
  CircleDot,
  Play,
  Clock,
  FileText,
  Sparkles,
  Eye,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const fontFamilies = [
  { label: 'Sans Serif', value: 'sans-serif' },
  { label: 'Serif', value: 'serif' },
  { label: 'Monospace', value: 'monospace' },
  { label: 'Arial', value: 'Arial' },
  { label: 'Georgia', value: 'Georgia' },
  { label: 'Verdana', value: 'Verdana' },
]

const presetColors = [
  '#5B21B6', '#7C3AED', '#8B5CF6',
  '#FBBF24', '#F59E0B', '#D97706',
  '#1F2937', '#374151', '#6B7280',
  '#FFFFFF', '#F3F4F6', '#E5E7EB',
  '#DC2626', '#059669', '#2563EB',
]

export function PropertiesPanel() {
  const [showImageDialog, setShowImageDialog] = useState(false)
  const [showPanelBgDialog, setShowPanelBgDialog] = useState(false)
  const [showSlideshowPreview, setShowSlideshowPreview] = useState(false)
  const { 
    currentTemplate, 
    currentSideIndex,
    currentPanelIndex, 
    selectedElementId, 
    updateElement,
    deleteElement,
    duplicateElement,
    updatePanelBackground,
    updatePanel,
    updateTemplateColors,
    selectElement,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    isMultiPageMode,
    pageConfigs,
    updatePageConfig,
    slideshowConfig,
    updateSlideshowConfig,
  } = useEditorStore()

  const multiPageMode = isMultiPageMode()
  const currentSide = currentTemplate?.sides[currentSideIndex]
  const currentPageConfig = currentSide ? pageConfigs[currentSide.id] || {} : {}

  if (!currentTemplate) return null
  if (!currentSide) return null
  
  const currentPanel = currentSide.panels[currentPanelIndex]
  if (!currentPanel) return null
  
  const selectedElement = selectedElementId 
    ? currentPanel.elements.find(e => e.id === selectedElementId)
    : null

  return (
    <div className="w-80 bg-card border-l border-border flex flex-col h-full scrollbar scrollbar-thin scrollbar-thumb-primary/30 scrollbar-track-transparent">
      <Tabs defaultValue="element" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0">
          <TabsTrigger 
            value="element" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-xs"
          >
            Element
          </TabsTrigger>
          <TabsTrigger 
            value="panel"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-xs"
          >
            Volet
          </TabsTrigger>
          <TabsTrigger 
            value="design"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-xs"
          >
            Design
          </TabsTrigger>
          {multiPageMode && (
            <TabsTrigger 
              value="slideshow"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-xs"
            >
              Diaporama
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="element" className="flex-1 overflow-hidden mt-0 data-[state=active]:flex data-[state=active]:flex-col">
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-6">
          {selectedElement ? (
            <>
              {/* Quick Actions */}
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
                  onClick={() => duplicateElement(currentSideIndex, currentPanelIndex, selectedElement.id)}
                >
                  <Copy className="w-4 h-4 mr-1" />
                  Dupliquer
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={() => deleteElement(currentSideIndex, currentPanelIndex, selectedElement.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <Separator />

              {/* Layer Controls */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Ordre des calques
                </h3>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => bringToFront(currentSideIndex, currentPanelIndex, selectedElement.id)}
                  >
                    <ChevronsUp className="w-4 h-4 mr-1" />
                    Devant
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => bringForward(currentSideIndex, currentPanelIndex, selectedElement.id)}
                  >
                    <ChevronUp className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => sendBackward(currentSideIndex, currentPanelIndex, selectedElement.id)}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => sendToBack(currentSideIndex, currentPanelIndex, selectedElement.id)}
                  >
                    <ChevronsDown className="w-4 h-4 mr-1" />
                    Derriere
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  z-index: {selectedElement.zIndex || 1}
                </p>
              </div>

              <Separator />

              {/* Position & Size */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Position et taille
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">X</Label>
                    <Input
                      type="number"
                      value={Math.round(selectedElement.x)}
                      onChange={(e) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { x: Number(e.target.value) })}
                      className="h-8"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Y</Label>
                    <Input
                      type="number"
                      value={Math.round(selectedElement.y)}
                      onChange={(e) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { y: Number(e.target.value) })}
                      className="h-8"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Largeur</Label>
                    <Input
                      type="number"
                      value={Math.round(selectedElement.width)}
                      onChange={(e) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { width: Number(e.target.value) })}
                      className="h-8"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Hauteur</Label>
                    <Input
                      type="number"
                      value={Math.round(selectedElement.height)}
                      onChange={(e) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { height: Number(e.target.value) })}
                      className="h-8"
                    />
                  </div>
                </div>

                {/* Rotation */}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <RotateCw className="w-3 h-3" />
                    Rotation ({selectedElement.rotation || 0}deg)
                  </Label>
                  <Slider
                    value={[selectedElement.rotation || 0]}
                    onValueChange={([value]) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { rotation: value })}
                    min={0}
                    max={360}
                    step={1}
                  />
                  <div className="flex gap-1">
                    {[0, 45, 90, 180, 270].map((deg) => (
                      <Button
                        key={deg}
                        variant="outline"
                        size="sm"
                        className={cn("flex-1 h-7 text-xs", selectedElement.rotation === deg && "bg-primary text-primary-foreground")}
                        onClick={() => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { rotation: deg })}
                      >
                        {deg}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Opacity */}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <CircleDot className="w-3 h-3" />
                    Opacite ({selectedElement.opacity ?? 100}%)
                  </Label>
                  <Slider
                    value={[selectedElement.opacity ?? 100]}
                    onValueChange={([value]) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { opacity: value })}
                    min={0}
                    max={100}
                    step={1}
                  />
                  <div className="flex gap-1">
                    {[25, 50, 75, 100].map((op) => (
                      <Button
                        key={op}
                        variant="outline"
                        size="sm"
                        className={cn("flex-1 h-7 text-xs", (selectedElement.opacity ?? 100) === op && "bg-primary text-primary-foreground")}
                        onClick={() => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { opacity: op })}
                      >
                        {op}%
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Text Properties */}
              {selectedElement.type === 'text' && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold flex items-center gap-2">
                      <Type className="w-4 h-4" />
                      Typographie
                    </h3>

                    {/* Text Style Presets */}
                    <div>
                      <Label className="text-xs text-muted-foreground">Styles predéfinis</Label>
                      <div className="grid grid-cols-2 gap-1 mt-2">
                        {textStylePresets.map(style => (
                          <Button
                            key={style.id}
                            variant="outline"
                            size="sm"
                            className={cn(
                              "h-auto py-1 px-2 text-left justify-start",
                              selectedElement.textStyle === style.id && "border-primary"
                            )}
                            onClick={() => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { 
                              textStyle: style.id,
                              fontSize: style.fontSize, 
                              fontWeight: style.fontWeight, 
                              color: style.color 
                            })}
                          >
                            <span 
                              className="truncate text-xs"
                              style={{ 
                                color: style.color,
                                fontWeight: style.fontWeight === 'bold' ? 700 : style.fontWeight === '600' ? 600 : 400
                              }}
                            >
                              {style.name}
                            </span>
                          </Button>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <Label className="text-xs text-muted-foreground">Police</Label>
                      <select
                        value={selectedElement.fontFamily || 'sans-serif'}
                        onChange={(e) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { fontFamily: e.target.value })}
                        className="w-full h-8 px-2 rounded-md border border-input bg-background text-sm"
                      >
                        {fontFamilies.map(font => (
                          <option key={font.value} value={font.value}>{font.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <Label className="text-xs text-muted-foreground">Taille ({selectedElement.fontSize}px)</Label>
                      <Slider
                        value={[selectedElement.fontSize || 16]}
                        onValueChange={([value]) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { fontSize: value })}
                        min={8}
                        max={120}
                        step={1}
                        className="mt-2"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant={selectedElement.fontWeight === 'bold' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { 
                          fontWeight: selectedElement.fontWeight === 'bold' ? 'normal' : 'bold' 
                        })}
                      >
                        <Bold className="w-4 h-4" />
                      </Button>
                      <div className="flex border rounded-md overflow-hidden">
                        <Button
                          variant={selectedElement.textAlign === 'left' ? 'default' : 'ghost'}
                          size="sm"
                          className="rounded-none"
                          onClick={() => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { textAlign: 'left' })}
                        >
                          <AlignLeft className="w-4 h-4" />
                        </Button>
                        <Button
                          variant={selectedElement.textAlign === 'center' ? 'default' : 'ghost'}
                          size="sm"
                          className="rounded-none"
                          onClick={() => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { textAlign: 'center' })}
                        >
                          <AlignCenter className="w-4 h-4" />
                        </Button>
                        <Button
                          variant={selectedElement.textAlign === 'right' ? 'default' : 'ghost'}
                          size="sm"
                          className="rounded-none"
                          onClick={() => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { textAlign: 'right' })}
                        >
                          <AlignRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs text-muted-foreground">Couleur du texte</Label>
                      <div className="flex items-center gap-2 mt-2">
                        <input
                          type="color"
                          value={selectedElement.color || '#000000'}
                          onChange={(e) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { color: e.target.value })}
                          className="w-8 h-8 rounded cursor-pointer"
                        />
                        <Input
                          value={selectedElement.color || '#000000'}
                          onChange={(e) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { color: e.target.value })}
                          className="h-8 flex-1 font-mono text-sm"
                        />
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {presetColors.map(color => (
                          <button
                            key={color}
                            className={cn(
                              "w-6 h-6 rounded border-2 transition-all",
                              selectedElement.color === color ? "border-primary scale-110" : "border-transparent hover:scale-105"
                            )}
                            style={{ backgroundColor: color }}
                            onClick={() => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { color })}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Image Properties */}
              {selectedElement.type === 'image' && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold flex items-center gap-2">
                      <Image className="w-4 h-4" />
                      Image
                    </h3>
                    
                    <div>
                      <Button
                        variant="outline"
                        className="w-full h-8"
                        onClick={() => setShowImageDialog(true)}
                      >
                        {selectedElement.imageUrl || selectedElement.src ? 'Changer l\'image' : 'Ajouter une image'}
                      </Button>
                      {selectedElement.imageUrl || selectedElement.src ? (
                        <p className="text-xs text-muted-foreground mt-2 truncate">
                          {selectedElement.imageUrl || selectedElement.src}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <Label className="text-xs text-muted-foreground">Arrondi ({selectedElement.borderRadius || 0}px)</Label>
                      <Slider
                        value={[selectedElement.borderRadius || 0]}
                        onValueChange={([value]) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { borderRadius: value })}
                        min={0}
                        max={200}
                        step={1}
                        className="mt-2"
                      />
                      <div className="flex gap-1 mt-2">
                        {[0, 8, 16, 32, 9999].map((r) => (
                          <Button
                            key={r}
                            variant="outline"
                            size="sm"
                            className={cn("flex-1 h-7 text-xs", selectedElement.borderRadius === r && "bg-primary text-primary-foreground")}
                            onClick={() => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { borderRadius: r })}
                          >
                            {r === 9999 ? 'Rond' : r}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Shape Properties */}
              {selectedElement.type === 'shape' && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold flex items-center gap-2">
                      <Square className="w-4 h-4" />
                      Forme
                    </h3>
                    
                    <div>
                      <Label className="text-xs text-muted-foreground">Couleur de fond</Label>
                      <div className="flex items-center gap-2 mt-2">
                        <input
                          type="color"
                          value={selectedElement.backgroundColor || '#000000'}
                          onChange={(e) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { backgroundColor: e.target.value })}
                          className="w-8 h-8 rounded cursor-pointer"
                        />
                        <Input
                          value={selectedElement.backgroundColor || '#000000'}
                          onChange={(e) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { backgroundColor: e.target.value })}
                          className="h-8 flex-1 font-mono text-sm"
                        />
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {presetColors.map(color => (
                          <button
                            key={color}
                            className={cn(
                              "w-6 h-6 rounded border-2 transition-all",
                              selectedElement.backgroundColor === color ? "border-primary scale-110" : "border-transparent hover:scale-105"
                            )}
                            style={{ backgroundColor: color }}
                            onClick={() => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { backgroundColor: color })}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs text-muted-foreground">Arrondi ({selectedElement.borderRadius || 0}px)</Label>
                      <Slider
                        value={[selectedElement.borderRadius || 0]}
                        onValueChange={([value]) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { borderRadius: value })}
                        min={0}
                        max={200}
                        step={1}
                        className="mt-2"
                      />
                      <div className="flex gap-1 mt-2">
                        {[0, 8, 16, 32, 9999].map((r) => (
                          <Button
                            key={r}
                            variant="outline"
                            size="sm"
                            className={cn("flex-1 h-7 text-xs", selectedElement.borderRadius === r && "bg-primary text-primary-foreground")}
                            onClick={() => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { borderRadius: r })}
                          >
                            {r === 9999 ? 'Rond' : r}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs text-muted-foreground">Image de fond (optionnel)</Label>
                      <Input
                        value={selectedElement.backgroundImage || ''}
                        onChange={(e) => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { backgroundImage: e.target.value })}
                        className="h-8 mt-1"
                        placeholder="https://..."
                      />
                      {selectedElement.backgroundImage && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full mt-1 text-xs text-destructive"
                          onClick={() => updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, { backgroundImage: '' })}
                        >
                          Supprimer image
                        </Button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </>
          ) : (
            /* Page Configuration when no element is selected */
            <div className="space-y-6">
              <div className="text-center py-4 bg-muted/30 rounded-lg">
                <FileText className="w-8 h-8 mx-auto mb-2 text-primary" />
                <p className="text-sm font-medium">Configuration de la page</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {currentSide.name}
                </p>
              </div>

              <Separator />

              {/* Page Name */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground flex items-center gap-1">
                  <Type className="w-3 h-3" />
                  Nom de la page
                </Label>
                <Input
                  value={currentPageConfig.name || currentSide.name}
                  onChange={(e) => updatePageConfig(currentSide.id, { name: e.target.value })}
                  placeholder={currentSide.name}
                  className="h-8"
                />
              </div>

              {multiPageMode && (
                <>
                  <Separator />

                  {/* Duration */}
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Duree ({currentPageConfig.duration || slideshowConfig.defaultDuration}s)
                    </Label>
                    <Slider
                      value={[currentPageConfig.duration || slideshowConfig.defaultDuration]}
                      onValueChange={([value]) => updatePageConfig(currentSide.id, { duration: value })}
                      min={1}
                      max={30}
                      step={1}
                    />
                    <div className="flex gap-1">
                      {[3, 5, 10, 15, 20].map((d) => (
                        <Button
                          key={d}
                          variant="outline"
                          size="sm"
                          className={cn(
                            "flex-1 h-7 text-xs",
                            (currentPageConfig.duration || slideshowConfig.defaultDuration) === d && "bg-primary text-primary-foreground"
                          )}
                          onClick={() => updatePageConfig(currentSide.id, { duration: d })}
                        >
                          {d}s
                        </Button>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Transition */}
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Transition
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['none', 'fade', 'slide', 'zoom'] as const).map((t) => (
                        <Button
                          key={t}
                          variant="outline"
                          size="sm"
                          className={cn(
                            "h-8 text-xs capitalize",
                            (currentPageConfig.transition || slideshowConfig.defaultTransition) === t && "bg-primary text-primary-foreground"
                          )}
                          onClick={() => updatePageConfig(currentSide.id, { transition: t })}
                        >
                          {t === 'none' ? 'Aucune' : t === 'fade' ? 'Fondu' : t === 'slide' ? 'Glissement' : 'Zoom'}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Border Radius */}
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <Square className="w-3 h-3" />
                      Arrondi ({currentPageConfig.borderRadius || 0}px)
                    </Label>
                    <Slider
                      value={[currentPageConfig.borderRadius || 0]}
                      onValueChange={([value]) => updatePageConfig(currentSide.id, { borderRadius: value })}
                      min={0}
                      max={48}
                      step={4}
                    />
                    <div className="flex gap-1">
                      {[0, 8, 16, 24, 32].map((r) => (
                        <Button
                          key={r}
                          variant="outline"
                          size="sm"
                          className={cn(
                            "flex-1 h-7 text-xs",
                            (currentPageConfig.borderRadius || 0) === r && "bg-primary text-primary-foreground"
                          )}
                          onClick={() => updatePageConfig(currentSide.id, { borderRadius: r })}
                        >
                          {r}
                        </Button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {!multiPageMode && (
                <div className="text-center py-6 text-muted-foreground">
                  <Square className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">Cliquez sur un element du canvas pour le modifier</p>
                </div>
              )}
            </div>
          )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="panel" className="flex-1 overflow-hidden mt-0 data-[state=active]:flex data-[state=active]:flex-col">
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Arriere-plan du volet
            </h3>
            <p className="text-xs text-muted-foreground">
              {currentSide.name} - {currentPanel.name}
            </p>
            
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={currentPanel.backgroundColor}
                onChange={(e) => updatePanelBackground(currentSideIndex, currentPanelIndex, e.target.value)}
                className="w-10 h-10 rounded cursor-pointer"
              />
              <Input
                value={currentPanel.backgroundColor}
                onChange={(e) => updatePanelBackground(currentSideIndex, currentPanelIndex, e.target.value)}
                className="flex-1 font-mono"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {presetColors.map(color => (
                <button
                  key={color}
                  className={cn(
                    "w-8 h-8 rounded-lg border-2 transition-all",
                    currentPanel.backgroundColor === color ? "border-primary scale-110" : "border-transparent hover:scale-105"
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => updatePanelBackground(currentSideIndex, currentPanelIndex, color)}
                />
              ))}
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Orientation</h3>
            <div className="flex gap-2">
              <Button
                variant={currentPanel.orientation === 'portrait' || !currentPanel.orientation ? 'default' : 'outline'}
                size="sm"
                className="flex-1"
                onClick={() => updatePanel(currentSideIndex, currentPanelIndex, { orientation: 'portrait' })}
              >
                Portrait
              </Button>
              <Button
                variant={currentPanel.orientation === 'landscape' ? 'default' : 'outline'}
                size="sm"
                className="flex-1"
                onClick={() => updatePanel(currentSideIndex, currentPanelIndex, { orientation: 'landscape' })}
              >
                Paysage
              </Button>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Image de fond</h3>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => setShowPanelBgDialog(true)}
            >
              {currentPanel.backgroundImage ? 'Changer l\'image' : 'Ajouter une image'}
            </Button>
            {currentPanel.backgroundImage && (
              <>
                <div>
                  <Label className="text-xs text-muted-foreground">Opacité de l'image</Label>
                  <Slider
                    value={[currentPanel.backgroundOpacity || 100]}
                    onValueChange={(value) => updatePanel(currentSideIndex, currentPanelIndex, { backgroundOpacity: value[0] })}
                    min={0}
                    max={100}
                    step={1}
                    className="mt-2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">{currentPanel.backgroundOpacity || 100}%</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-destructive"
                  onClick={() => updatePanel(currentSideIndex, currentPanelIndex, { backgroundImage: '', backgroundOpacity: 100 })}
                >
                  Supprimer l'image de fond
                </Button>
              </>
            )}
          </div>

          <Separator />

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Elements du volet</h3>
            <p className="text-xs text-muted-foreground">
              {currentPanel.elements.length} element{currentPanel.elements.length > 1 ? 's' : ''}
            </p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {currentPanel.elements.map((element, index) => (
                <div
                  key={element.id}
                  className={cn(
                    "p-2 rounded-lg border cursor-pointer transition-colors",
                    selectedElementId === element.id 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:bg-muted"
                  )}
                  onClick={() => selectElement(element.id)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{index + 1}</span>
                    <span className="text-sm capitalize">{element.type}</span>
                    {element.content && (
                      <span className="text-xs text-muted-foreground truncate flex-1">
                        - {element.content.substring(0, 15)}...
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Tous les volets</h3>
            <div className="space-y-2">
              {currentSide.panels.map((panel, index) => (
                <div
                  key={panel.id}
                  className={cn(
                    "p-2 rounded-lg border cursor-pointer transition-colors flex items-center gap-3",
                    currentPanelIndex === index 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:bg-muted"
                  )}
                  onClick={() => useEditorStore.getState().setCurrentPanel(currentSideIndex, index)}
                >
                  <div 
                    className="w-8 h-10 rounded border"
                    style={{ backgroundColor: panel.backgroundColor }}
                  />
                  <div>
                    <p className="text-sm font-medium">Volet {index + 1}</p>
                    <p className="text-xs text-muted-foreground">{panel.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="design" className="flex-1 overflow-hidden mt-0 data-[state=active]:flex data-[state=active]:flex-col">
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Palette de couleurs</h3>
            
            <div className="space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">Couleur primaire</Label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="color"
                    value={currentTemplate.primaryColor}
                    onChange={(e) => updateTemplateColors(e.target.value, currentTemplate.secondaryColor, currentTemplate.accentColor)}
                    className="w-8 h-8 rounded cursor-pointer"
                  />
                  <Input
                    value={currentTemplate.primaryColor}
                    onChange={(e) => updateTemplateColors(e.target.value, currentTemplate.secondaryColor, currentTemplate.accentColor)}
                    className="h-8 flex-1 font-mono text-sm"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Couleur secondaire</Label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="color"
                    value={currentTemplate.secondaryColor}
                    onChange={(e) => updateTemplateColors(currentTemplate.primaryColor, e.target.value, currentTemplate.accentColor)}
                    className="w-8 h-8 rounded cursor-pointer"
                  />
                  <Input
                    value={currentTemplate.secondaryColor}
                    onChange={(e) => updateTemplateColors(currentTemplate.primaryColor, e.target.value, currentTemplate.accentColor)}
                    className="h-8 flex-1 font-mono text-sm"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Couleur accent</Label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="color"
                    value={currentTemplate.accentColor}
                    onChange={(e) => updateTemplateColors(currentTemplate.primaryColor, currentTemplate.secondaryColor, e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer"
                  />
                  <Input
                    value={currentTemplate.accentColor}
                    onChange={(e) => updateTemplateColors(currentTemplate.primaryColor, currentTemplate.secondaryColor, e.target.value)}
                    className="h-8 flex-1 font-mono text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Apercu des couleurs</h3>
            <div className="flex gap-2">
              <div className="flex-1 text-center">
                <div 
                  className="h-16 rounded-lg shadow-inner mb-1"
                  style={{ backgroundColor: currentTemplate.primaryColor }}
                />
                <span className="text-xs text-muted-foreground">Primaire</span>
              </div>
              <div className="flex-1 text-center">
                <div 
                  className="h-16 rounded-lg shadow-inner mb-1"
                  style={{ backgroundColor: currentTemplate.secondaryColor }}
                />
                <span className="text-xs text-muted-foreground">Secondaire</span>
              </div>
              <div className="flex-1 text-center">
                <div 
                  className="h-16 rounded-lg shadow-inner mb-1"
                  style={{ backgroundColor: currentTemplate.accentColor }}
                />
                <span className="text-xs text-muted-foreground">Accent</span>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Format du depliant</h3>
            <div className="bg-muted rounded-lg p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Type</span>
                <span className="font-medium">Tri-fold (3 volets)</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Faces</span>
                <span className="font-medium">Recto + Verso</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Panneaux</span>
                <span className="font-medium">6 (3 x 2)</span>
              </div>
            </div>
          </div>
            </div>
          </ScrollArea>
        </TabsContent>

        {/* Slideshow Configuration Tab */}
        {multiPageMode && (
          <TabsContent value="slideshow" className="flex-1 overflow-hidden mt-0 data-[state=active]:flex data-[state=active]:flex-col">
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-6">
                <div className="text-center py-4 bg-primary/5 rounded-lg">
                  <Play className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <p className="text-sm font-medium">Configuration du diaporama</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {currentTemplate.sides.length} pages
                  </p>
                </div>

                {/* Launch Preview Button */}
                <Button 
                  className="w-full gap-2" 
                  size="lg"
                  onClick={() => setShowSlideshowPreview(true)}
                >
                  <Eye className="w-5 h-5" />
                  Lancer la previsualisation
                </Button>

                <Separator />

                {/* Auto Play */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm">Lecture automatique</Label>
                    <p className="text-xs text-muted-foreground">Demarrer automatiquement</p>
                  </div>
                  <Switch
                    checked={slideshowConfig.autoPlay}
                    onCheckedChange={(checked) => updateSlideshowConfig({ autoPlay: checked })}
                  />
                </div>

                <Separator />

                {/* Default Duration */}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Duree par defaut ({slideshowConfig.defaultDuration}s)
                  </Label>
                  <Slider
                    value={[slideshowConfig.defaultDuration]}
                    onValueChange={([value]) => updateSlideshowConfig({ defaultDuration: value })}
                    min={1}
                    max={30}
                    step={1}
                  />
                  <div className="flex gap-1">
                    {[3, 5, 10, 15, 20].map((d) => (
                      <Button
                        key={d}
                        variant="outline"
                        size="sm"
                        className={cn(
                          "flex-1 h-7 text-xs",
                          slideshowConfig.defaultDuration === d && "bg-primary text-primary-foreground"
                        )}
                        onClick={() => updateSlideshowConfig({ defaultDuration: d })}
                      >
                        {d}s
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Default Transition */}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Transition par defaut
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['none', 'fade', 'slide', 'zoom'] as const).map((t) => (
                      <Button
                        key={t}
                        variant="outline"
                        size="sm"
                        className={cn(
                          "h-8 text-xs capitalize",
                          slideshowConfig.defaultTransition === t && "bg-primary text-primary-foreground"
                        )}
                        onClick={() => updateSlideshowConfig({ defaultTransition: t })}
                      >
                        {t === 'none' ? 'Aucune' : t === 'fade' ? 'Fondu' : t === 'slide' ? 'Glissement' : 'Zoom'}
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Transition Duration */}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    Vitesse de transition ({slideshowConfig.transitionDuration}ms)
                  </Label>
                  <Slider
                    value={[slideshowConfig.transitionDuration]}
                    onValueChange={([value]) => updateSlideshowConfig({ transitionDuration: value })}
                    min={100}
                    max={2000}
                    step={100}
                  />
                  <div className="flex gap-1">
                    {[200, 500, 800, 1000, 1500].map((d) => (
                      <Button
                        key={d}
                        variant="outline"
                        size="sm"
                        className={cn(
                          "flex-1 h-7 text-xs",
                          slideshowConfig.transitionDuration === d && "bg-primary text-primary-foreground"
                        )}
                        onClick={() => updateSlideshowConfig({ transitionDuration: d })}
                      >
                        {d >= 1000 ? `${d / 1000}s` : `${d}ms`}
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Loop */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm">Boucle</Label>
                    <p className="text-xs text-muted-foreground">Recommencer apres la derniere page</p>
                  </div>
                  <Switch
                    checked={slideshowConfig.loop}
                    onCheckedChange={(checked) => updateSlideshowConfig({ loop: checked })}
                  />
                </div>

                <Separator />

                {/* Show Controls */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm">Afficher les controles</Label>
                    <p className="text-xs text-muted-foreground">Boutons de navigation</p>
                  </div>
                  <Switch
                    checked={slideshowConfig.showControls}
                    onCheckedChange={(checked) => updateSlideshowConfig({ showControls: checked })}
                  />
                </div>

                <Separator />

                {/* Show Progress */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm">Afficher la progression</Label>
                    <p className="text-xs text-muted-foreground">Barre de progression</p>
                  </div>
                  <Switch
                    checked={slideshowConfig.showProgress}
                    onCheckedChange={(checked) => updateSlideshowConfig({ showProgress: checked })}
                  />
                </div>

                <Separator />

                {/* Pages Summary */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold">Resume des pages</h3>
                  <div className="space-y-2">
                    {currentTemplate.sides.map((side, index) => {
                      const config = pageConfigs[side.id] || {}
                      return (
                        <div 
                          key={side.id}
                          className={cn(
                            "p-2 rounded-lg border text-xs",
                            currentSideIndex === index ? "border-primary bg-primary/5" : "border-border"
                          )}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium">{config.name || side.name}</span>
                            <span className="text-muted-foreground">
                              {config.duration || slideshowConfig.defaultDuration}s
                            </span>
                          </div>
                          <div className="text-muted-foreground mt-1">
                            Transition: {(config.transition || slideshowConfig.defaultTransition) === 'none' 
                              ? 'Aucune' 
                              : config.transition || slideshowConfig.defaultTransition}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </ScrollArea>
          </TabsContent>
        )}
      </Tabs>

      {/* Image Upload Dialog */}
      {selectedElement?.type === 'image' && (
        <ImageUploadDialog
          open={showImageDialog}
          onOpenChange={setShowImageDialog}
          currentImageUrl={selectedElement.imageUrl || selectedElement.src || ''}
          onImageSelected={(imageUrl) => {
            updateElement(currentSideIndex, currentPanelIndex, selectedElement.id, {
              imageUrl,
              src: imageUrl,
            })
          }}
        />
      )}

      {/* Panel Background Image Dialog */}
      <ImageUploadDialog
        open={showPanelBgDialog}
        onOpenChange={setShowPanelBgDialog}
        currentImageUrl={currentPanel.backgroundImage || ''}
        onImageSelected={(imageUrl) => {
          updatePanel(currentSideIndex, currentPanelIndex, {
            backgroundImage: imageUrl,
          })
        }}
      />

      {/* Slideshow Preview Dialog */}
      <SlideshowPreview
        open={showSlideshowPreview}
        onOpenChange={setShowSlideshowPreview}
      />
    </div>
  )
}
