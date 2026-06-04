'use client'

import { useRef, useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Slider } from '@/components/ui/slider'
import { recognizeShape } from '@/lib/shape-recognition'
import type { Point, RecognizedShape } from '@/lib/shape-recognition'

interface FreehandDrawDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onShapeCreated: (data: {
    type: 'freehand' | 'shape'
    shapeType?: RecognizedShape
    points: Point[]
    color: string
    strokeWidth: number
  }) => void
}

export function FreehandDrawDialog({
  open,
  onOpenChange,
  onShapeCreated,
}: FreehandDrawDialogProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [points, setPoints] = useState<Point[]>([])
  const [isDrawing, setIsDrawing] = useState(false)
  const [mode, setMode] = useState<'free' | 'semi'>('free')
  const [color, setColor] = useState('#000000')
  const [strokeWidth, setStrokeWidth] = useState(2)
  const [recognizedShape, setRecognizedShape] = useState<RecognizedShape | null>(null)
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })

  // Initialize canvas with proper size (only once when dialog opens)
  useEffect(() => {
    if (!open || !canvasRef.current) return

    const canvas = canvasRef.current
    const container = canvas.parentElement

    if (container) {
      const width = container.clientWidth
      const height = container.clientHeight
      
      // Only set canvas dimensions once at initialization
      canvas.width = width
      canvas.height = height
      setContainerSize({ width, height })

      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, width, height)
      }
    }

    setPoints([])
    setRecognizedShape(null)
  }, [open])

  // Redraw canvas when points change (separate effect)
  useEffect(() => {
    if (!canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw grid for reference
    ctx.strokeStyle = '#f0f0f0'
    ctx.lineWidth = 0.5
    for (let i = 0; i < canvas.width; i += 20) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, canvas.height)
      ctx.stroke()
    }
    for (let i = 0; i < canvas.height; i += 20) {
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(canvas.width, i)
      ctx.stroke()
    }

    // Draw points
    if (points.length > 1) {
      ctx.strokeStyle = color
      ctx.lineWidth = strokeWidth
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(points[0].x, points[0].y)

      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y)
      }
      ctx.stroke()
    }

    // Draw recognized shape preview if in semi mode
    if (mode === 'semi' && recognizedShape && recognizedShape !== 'freehand') {
      ctx.strokeStyle = '#0066ff'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])

      // Draw bounding box
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
      points.forEach(p => {
        minX = Math.min(minX, p.x)
        minY = Math.min(minY, p.y)
        maxX = Math.max(maxX, p.x)
        maxY = Math.max(maxY, p.y)
      })

      if (minX !== Infinity) {
        ctx.strokeRect(minX, minY, maxX - minX, maxY - minY)
      }
      ctx.setLineDash([])
    }
  }, [points, color, strokeWidth, mode, recognizedShape])

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setIsDrawing(true)
    setPoints([{ x, y }])
    setRecognizedShape(null)
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const newPoints = [...points, { x, y }]
    setPoints(newPoints)

    // Auto-recognize shape in semi mode
    if (mode === 'semi' && newPoints.length > 8) {
      const result = recognizeShape(newPoints)
      setRecognizedShape(result.shape)
    }
  }

  const handleMouseUp = () => {
    setIsDrawing(false)

    // Final shape recognition in semi mode
    if (mode === 'semi' && points.length > 8) {
      const result = recognizeShape(points)
      setRecognizedShape(result.shape)
    }
  }

  const handleClear = () => {
    setPoints([])
    setRecognizedShape(null)

    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d')
      if (ctx) {
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height)
      }
    }
  }

  const handleConfirm = () => {
    if (points.length < 2) return

    let finalShape: RecognizedShape = 'freehand'
    if (mode === 'semi' && recognizedShape && recognizedShape !== 'freehand') {
      finalShape = recognizedShape
    }

    onShapeCreated({
      type: mode === 'semi' ? 'shape' : 'freehand',
      shapeType: finalShape,
      points,
      color,
      strokeWidth,
    })

    handleClear()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] sm:max-h-[800px] flex flex-col">
        <DialogHeader>
          <DialogTitle>Outil de Dessin Libre</DialogTitle>
          <DialogDescription>
            Dessinez en mode libre pour des formes personnalisées, ou en mode semi-libre avec reconnaissance automatique de formes géométriques
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="free" className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="free" onClick={() => setMode('free')}>
              Mode Libre
            </TabsTrigger>
            <TabsTrigger value="semi" onClick={() => setMode('semi')}>
              Mode Semi-Libre
            </TabsTrigger>
          </TabsList>

          <TabsContent value="free" className="flex-1 flex flex-col overflow-hidden mt-4">
            <div className="flex-1 border border-border rounded-lg overflow-hidden bg-white flex">
              <canvas
                ref={canvasRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                className="cursor-crosshair flex-1"
                style={{ touchAction: 'none' }}
              />
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-sm font-medium">Couleur</label>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-full h-8 cursor-pointer rounded border border-border"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Épaisseur: {strokeWidth}px</label>
                <Slider
                  value={[strokeWidth]}
                  onValueChange={(v) => setStrokeWidth(v[0])}
                  min={1}
                  max={10}
                  step={1}
                  className="mt-1"
                />
              </div>
              <div className="text-xs text-muted-foreground">
                Points dessinés: {points.length}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="semi" className="flex-1 flex flex-col overflow-hidden mt-4">
            <div className="flex-1 border border-border rounded-lg overflow-hidden bg-white flex">
              <canvas
                ref={canvasRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                className="cursor-crosshair flex-1"
                style={{ touchAction: 'none' }}
              />
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-sm font-medium">Couleur</label>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-full h-8 cursor-pointer rounded border border-border"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Épaisseur: {strokeWidth}px</label>
                <Slider
                  value={[strokeWidth]}
                  onValueChange={(v) => setStrokeWidth(v[0])}
                  min={1}
                  max={10}
                  step={1}
                  className="mt-1"
                />
              </div>
              {recognizedShape && recognizedShape !== 'freehand' && (
                <div className="p-2 bg-blue-50 rounded border border-blue-200 text-sm">
                  Forme détectée: <strong>{recognizedShape}</strong>
                </div>
              )}
              <div className="text-xs text-muted-foreground">
                Points dessinés: {points.length}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClear}>
            Effacer
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={points.length < 2}
          >
            Ajouter à la Page
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
