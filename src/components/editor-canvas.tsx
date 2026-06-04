'use client'

import { useRef, useCallback, useState, useEffect } from 'react'
import { useEditorStore } from '@/lib/editor-store'
import { CanvasElement } from './canvas-element'
import { LayersPanel } from './layers-panel'
import { PANEL_WIDTH, PANEL_HEIGHT, documentFormats } from '@/lib/templates'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Crosshair } from 'lucide-react'

export function EditorCanvas() {
  const {
    currentTemplate,
    currentSideIndex,
    currentPanelIndex,
    selectedElementId,
    selectElement,
    setCurrentPanel,
    zoom,
    setZoom,
    viewMode,
  } = useEditorStore()
  const canvasRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Panning state
  const [isPanning, setIsPanning] = useState(false)
  const [panStart, setPanStart] = useState({ x: 0, y: 0 })
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 })

  // Pinch-to-zoom state
  const pinchStartDistanceRef = useRef(0)
  const pinchStartZoomRef = useRef(zoom)

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current || (e.target as HTMLElement).classList.contains('panel-area')) {
      selectElement(null)
    }
  }, [selectElement])

  // Panning handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Only pan on middle click or when holding space (handled by isPanning state)
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      e.preventDefault()
      setIsPanning(true)
      setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y })
    }
  }, [panOffset])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isPanning) {
      setPanOffset({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      })
    }
  }, [isPanning, panStart])

  const handleMouseUp = useCallback(() => {
    setIsPanning(false)
  }, [])

  useEffect(() => {
    if (isPanning) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isPanning, handleMouseMove, handleMouseUp])

  // Wheel zoom and scroll pan
  const handleWheel = useCallback(
    (e: WheelEvent) => {
      const container = containerRef.current
      if (!container) return

      if (e.ctrlKey || e.metaKey) {
        // Ctrl+wheel or trackpad pinch → zoom (zoom by ~5% per scroll)
        e.preventDefault()
        // Calculate zoom increment as percentage of current zoom
        const zoomIncrement = Math.max(5, zoom * 0.05)
        const delta = e.deltaY > 0 ? -zoomIncrement : zoomIncrement
        const newZoom = Math.min(200, Math.max(25, zoom + delta))
        // Round to 1 decimal place to avoid floating point issues
        const roundedZoom = Math.round(newZoom * 10) / 10
        setZoom(roundedZoom)
      } else {
        // Normal scroll → pan
        e.preventDefault()
        setPanOffset((prev) => ({
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY,
        }))
      }
    },
    [zoom, setZoom]
  )

  // Touch pinch-to-zoom
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0]
      const touch2 = e.touches[1]
      const distance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      )
      pinchStartDistanceRef.current = distance
      pinchStartZoomRef.current = zoom
    }
  }, [zoom])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0]
      const touch2 = e.touches[1]
      const distance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      )

      const startDistance = pinchStartDistanceRef.current
      if (startDistance > 0) {
        const scale = distance / startDistance
        const newZoom = Math.min(200, Math.max(25, pinchStartZoomRef.current * scale))
        // Round to 1 decimal place
        const roundedZoom = Math.round(newZoom * 10) / 10
        setZoom(roundedZoom)
      }
    }
  }, [setZoom])

  // Center canvas
  const centerCanvas = useCallback(() => {
    setPanOffset({ x: 0, y: 0 })
  }, [])

  if (!currentTemplate) return null

  const currentSide = currentTemplate.sides[currentSideIndex]
  const currentPanel = currentSide.panels[currentPanelIndex]
  const scale = zoom / 100
  
  // Get panel dimensions based on format
  const formatConfig = documentFormats.find(f => f.id === currentTemplate.format) || documentFormats[0]
  const panelWidth = formatConfig.panelWidth
  const panelHeight = formatConfig.panelHeight

  // Set up wheel event listener
  useEffect(() => {
    const container = containerRef.current
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false })
      return () => container.removeEventListener('wheel', handleWheel)
    }
  }, [handleWheel])

  // Individual view shows only the current panel
  if (viewMode === 'individual') {
    return (
      <div
        ref={containerRef}
        className={cn(
          "flex-1 relative overflow-hidden bg-muted/30",
          isPanning && "cursor-grabbing"
        )}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
      >
        {/* Center button */}
        <Button
          variant="outline"
          size="sm"
          className="absolute top-4 right-4 z-20 gap-1"
          onClick={centerCanvas}
        >
          <Crosshair className="w-4 h-4" />
          Centrer
        </Button>

        <div 
          className="absolute inset-0 flex items-center justify-center overflow-hidden"
          style={{
            transform: `translate(${panOffset.x}px, ${panOffset.y}px)`,
          }}
        >
          <div className="flex flex-col items-center gap-4 p-8">
            {/* Side and Panel label */}
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              {currentSide.name} - {currentPanel.name}
            </div>
            
            {/* Single panel view */}
            <div
              ref={canvasRef}
              className="relative shadow-2xl transition-transform bg-white"
              style={{
                transform: `scale(${scale})`,
                transformOrigin: 'center center',
              }}
              onClick={handleCanvasClick}
            >
              <div
                className="relative panel-area ring-2 ring-primary ring-inset"
                style={{
                  width: panelWidth,
                  height: panelHeight,
                  backgroundColor: currentPanel.backgroundColor,
                }}
              >
                {/* Panel label */}
                <div className="absolute top-2 left-2 text-[10px] font-medium text-gray-400 bg-white/80 px-1.5 py-0.5 rounded z-50">
                  {currentPanel.name}
                </div>
                
                {/* Elements */}
                {currentPanel.elements.map((element) => (
                  <CanvasElement
                    key={element.id}
                    element={element}
                    sideIndex={currentSideIndex}
                    panelIndex={currentPanelIndex}
                    isSelected={selectedElementId === element.id}
                    zoom={zoom}
                  />
                ))}
              </div>
            </div>

            {/* Panel navigation */}
            <div className="flex gap-2">
              {currentSide.panels.map((panel, index) => (
                <button
                  key={panel.id}
                  className={cn(
                    "text-xs px-3 py-1.5 rounded-full transition-colors",
                    currentPanelIndex === index 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                  onClick={() => setCurrentPanel(currentSideIndex, index)}
                >
                  Volet {index + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Pan instruction */}
        <div className="absolute bottom-4 left-4 text-xs text-muted-foreground bg-background/80 px-2 py-1 rounded">
          Alt + Clic pour deplacer le canvas
        </div>
        
        {/* Layers Panel */}
        <LayersPanel />
      </div>
    )
  }

  // Grouped view shows all panels side by side
  return (
    <div
      ref={containerRef}
      className={cn(
        "flex-1 relative overflow-hidden bg-muted/30",
        isPanning && "cursor-grabbing"
      )}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
    >
      {/* Center button */}
      <Button
        variant="outline"
        size="sm"
        className="absolute top-4 right-4 z-20 gap-1"
        onClick={centerCanvas}
      >
        <Crosshair className="w-4 h-4" />
        Centrer
      </Button>

      <div 
        className="absolute inset-0 flex items-center justify-center overflow-hidden"
        style={{
          transform: `translate(${panOffset.x}px, ${panOffset.y}px)`,
        }}
      >
        <div className="flex flex-col items-center gap-4 p-8">
          {/* Side label */}
          <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            {currentSide.name} - {formatConfig.panelsPerSide} Volet{formatConfig.panelsPerSide > 1 ? 's' : ''}
          </div>
          
          {/* Panels side by side */}
          <div
            ref={canvasRef}
            className="relative shadow-2xl transition-transform bg-white"
            style={{
              transform: `scale(${scale})`,
              transformOrigin: 'center center',
            }}
            onClick={handleCanvasClick}
          >
            <div className="flex">
              {currentSide.panels.map((panel, panelIndex) => (
                <div
                  key={panel.id}
                  className={cn(
                    "relative panel-area cursor-pointer transition-all border-r last:border-r-0 border-dashed border-gray-300",
                    currentPanelIndex === panelIndex && "ring-2 ring-primary ring-inset"
                  )}
                  style={{
                    width: panelWidth,
                    height: panelHeight,
                    backgroundColor: panel.backgroundColor,
                  }}
                  onClick={(e) => {
                    e.stopPropagation()
                    setCurrentPanel(currentSideIndex, panelIndex)
                  }}
                >
                  {/* Panel label */}
                  <div className="absolute top-2 left-2 text-[10px] font-medium text-gray-400 bg-white/80 px-1.5 py-0.5 rounded z-50">
                    {panel.name}
                  </div>
                  
                  {/* Elements */}
                  {panel.elements.map((element) => (
                    <CanvasElement
                      key={element.id}
                      element={element}
                      sideIndex={currentSideIndex}
                      panelIndex={panelIndex}
                      isSelected={selectedElementId === element.id && currentPanelIndex === panelIndex}
                      zoom={zoom}
                    />
                  ))}
                </div>
              ))}
            </div>
            
            {/* Fold lines indicators - only show for multi-panel formats */}
            {formatConfig.panelsPerSide > 1 && (
              <>
                {Array.from({ length: formatConfig.panelsPerSide - 1 }).map((_, i) => (
                  <div 
                    key={i}
                    className="absolute top-0 w-px h-full bg-gray-300 pointer-events-none" 
                    style={{ 
                      left: panelWidth * (i + 1), 
                      borderLeft: '1px dashed #ccc' 
                    }} 
                  />
                ))}
              </>
            )}
          </div>

          {/* Panel names */}
          <div className="flex gap-0" style={{ transform: `scale(${scale})`, transformOrigin: 'center top' }}>
            {currentSide.panels.map((panel, index) => (
              <div
                key={panel.id}
                className={cn(
                  "text-xs text-center py-1 cursor-pointer transition-colors",
                  currentPanelIndex === index ? "text-primary font-medium" : "text-muted-foreground"
                )}
                style={{ width: panelWidth }}
                onClick={() => setCurrentPanel(currentSideIndex, index)}
              >
                Volet {index + 1}: {panel.name}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Pan instruction */}
      <div className="absolute bottom-4 left-4 text-xs text-muted-foreground bg-background/80 px-2 py-1 rounded">
        Alt + Clic pour deplacer le canvas
      </div>
      
      {/* Layers Panel */}
      <LayersPanel />
    </div>
  )
}
