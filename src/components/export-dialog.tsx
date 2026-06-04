'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { useEditorStore } from '@/lib/editor-store'
import { PANEL_WIDTH, PANEL_HEIGHT, documentFormats, type DocumentFormat } from '@/lib/templates'
import type { BrochureElement } from '@/lib/templates'
import { 
  Download, 
  FileImage, 
  FileText, 
  Loader2,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react'

interface ExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

type ExportFormat = 'png' | 'jpg' | 'pdf'
type ExportQuality = 'standard' | 'high' | 'print'

const formatOptions = [
  { value: 'png' as const, label: 'PNG', description: 'Meilleur pour le web, fond transparent', icon: FileImage },
  { value: 'jpg' as const, label: 'JPG', description: 'Fichier plus leger, pas de transparence', icon: ImageIcon },
  { value: 'pdf' as const, label: 'PDF', description: 'Ideal pour impression professionnelle', icon: FileText },
]

const qualityOptions = [
  { value: 'standard' as const, label: 'Standard', description: '72 DPI - Utilisation web', multiplier: 1 },
  { value: 'high' as const, label: 'Haute qualite', description: '150 DPI - Bonne qualite', multiplier: 2 },
  { value: 'print' as const, label: 'Impression', description: '300 DPI - Qualite professionnelle', multiplier: 3 },
]

async function renderSideToCanvas(
  side: { panels: { backgroundColor: string; elements: BrochureElement[] }[] },
  qualityMultiplier: number,
  formatId: DocumentFormat = 'trifold-a4'
): Promise<HTMLCanvasElement> {
  const formatConfig = documentFormats.find(f => f.id === formatId) || documentFormats[0]
  const panelWidth = formatConfig.panelWidth
  const panelHeight = formatConfig.panelHeight
  const panelsPerSide = formatConfig.panelsPerSide

  const fullWidth = panelWidth * panelsPerSide * qualityMultiplier
  const fullHeight = panelHeight * qualityMultiplier

  const canvas = document.createElement('canvas')
  canvas.width = fullWidth
  canvas.height = fullHeight
  const ctx = canvas.getContext('2d')

  if (!ctx) throw new Error('Could not get canvas context')

  // Enable better text rendering
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  // Draw each panel
  for (let panelIndex = 0; panelIndex < side.panels.length; panelIndex++) {
    const panel = side.panels[panelIndex]
    const panelOffsetX = panelIndex * panelWidth * qualityMultiplier

    // Draw panel background
    ctx.fillStyle = panel.backgroundColor
    ctx.fillRect(panelOffsetX, 0, panelWidth * qualityMultiplier, fullHeight)

    // Sort elements by zIndex
    const sortedElements = [...panel.elements].sort((a, b) => (a.zIndex || 1) - (b.zIndex || 1))

    // Draw elements
    for (const element of sortedElements) {
      ctx.save()

      const x = panelOffsetX + element.x * qualityMultiplier
      const y = element.y * qualityMultiplier
      const w = element.width * qualityMultiplier
      const h = element.height * qualityMultiplier
      const centerX = x + w / 2
      const centerY = y + h / 2

      // Apply rotation if present
      if (element.rotation) {
        ctx.translate(centerX, centerY)
        ctx.rotate((element.rotation * Math.PI) / 180)
        ctx.translate(-centerX, -centerY)
      }

      if (element.type === 'shape') {
        ctx.fillStyle = element.backgroundColor || '#000000'
        if (element.borderRadius) {
          const radius = Math.min(element.borderRadius * qualityMultiplier, w / 2, h / 2)
          ctx.beginPath()
          ctx.roundRect(x, y, w, h, radius)
          ctx.fill()
        } else {
          ctx.fillRect(x, y, w, h)
        }
      } else if (element.type === 'text' && element.content) {
        ctx.fillStyle = element.color || '#000000'
        const fontSize = (element.fontSize || 16) * qualityMultiplier
        const fontWeight = element.fontWeight || 'normal'
        const fontFamily = element.fontFamily || 'Arial, sans-serif'
        ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`
        ctx.textBaseline = 'top'

        // Handle multiline text with word wrap
        const lines = element.content.split('\n')
        const lineHeight = fontSize * 1.3

        let currentY = y
        for (const line of lines) {
          // Word wrap
          const words = line.split(' ')
          let currentLine = ''

          for (const word of words) {
            const testLine = currentLine + (currentLine ? ' ' : '') + word
            const metrics = ctx.measureText(testLine)
            
            if (metrics.width > w && currentLine) {
              // Draw current line
              drawTextLine(ctx, currentLine, x, currentY, w, element.textAlign)
              currentLine = word
              currentY += lineHeight
            } else {
              currentLine = testLine
            }
          }
          
          // Draw remaining text
          if (currentLine) {
            drawTextLine(ctx, currentLine, x, currentY, w, element.textAlign)
            currentY += lineHeight
          }
        }
      } else if (element.type === 'image' && (element.imageUrl || element.src)) {
        try {
          const img = new window.Image()
          img.crossOrigin = 'anonymous'
          await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve()
            img.onerror = () => reject(new Error('Image load failed'))
            img.src = element.imageUrl || element.src || ''
          })
          
          if (element.borderRadius) {
            ctx.beginPath()
            const radius = Math.min(element.borderRadius * qualityMultiplier, w / 2, h / 2)
            ctx.roundRect(x, y, w, h, radius)
            ctx.clip()
          }
          ctx.drawImage(img, x, y, w, h)
        } catch {
          // Draw placeholder for failed images
          ctx.fillStyle = '#E5E7EB'
          ctx.fillRect(x, y, w, h)
          ctx.fillStyle = '#9CA3AF'
          ctx.font = `${12 * qualityMultiplier}px Arial`
          ctx.textAlign = 'center'
          ctx.fillText('Image', x + w / 2, y + h / 2)
        }
      } else if (element.type === 'icon') {
        // Draw icon as a circle with icon
        ctx.fillStyle = element.color || '#000000'
        ctx.beginPath()
        ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 3, 0, Math.PI * 2)
        ctx.fill()
      } else if (element.type === 'decorative') {
        if (element.decorativeType === 'divider-line') {
          ctx.fillStyle = element.backgroundColor || '#000000'
          ctx.fillRect(x, y, w, h)
        } else if (element.decorativeType === 'divider-dots') {
          ctx.fillStyle = element.backgroundColor || '#000000'
          const dotCount = 5
          const dotSize = Math.min(h, w / (dotCount * 2)) * 0.8
          const spacing = w / dotCount
          for (let i = 0; i < dotCount; i++) {
            ctx.beginPath()
            ctx.arc(x + spacing / 2 + i * spacing, y + h / 2, dotSize / 2, 0, Math.PI * 2)
            ctx.fill()
          }
        } else if (element.decorativeType === 'badge' || element.decorativeType === 'ribbon') {
          ctx.fillStyle = element.backgroundColor || '#000000'
          if (element.decorativeType === 'badge') {
            ctx.beginPath()
            ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2)
            ctx.fill()
          } else {
            ctx.fillRect(x, y, w, h)
          }
        } else if (element.decorativeType === 'corner') {
          ctx.fillStyle = element.backgroundColor || '#000000'
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x + w, y)
          ctx.lineTo(x + w, y + h)
          ctx.closePath()
          ctx.fill()
        } else if (element.decorativeType === 'wave') {
          ctx.fillStyle = element.backgroundColor || '#000000'
          ctx.beginPath()
          ctx.moveTo(x, y + h)
          for (let i = 0; i <= w; i += w / 20) {
            const waveY = y + h / 2 + Math.sin((i / w) * Math.PI * 4) * (h / 4)
            ctx.lineTo(x + i, waveY)
          }
          ctx.lineTo(x + w, y + h)
          ctx.closePath()
          ctx.fill()
        }
      }

      ctx.restore()
    }

    // Draw fold line between panels (except last)
    if (panelIndex < side.panels.length - 1) {
      ctx.save()
      ctx.strokeStyle = '#CCCCCC'
      ctx.setLineDash([5 * qualityMultiplier, 5 * qualityMultiplier])
      ctx.lineWidth = 1 * qualityMultiplier
      ctx.beginPath()
      const lineX = (panelIndex + 1) * panelWidth * qualityMultiplier
      ctx.moveTo(lineX, 0)
      ctx.lineTo(lineX, fullHeight)
      ctx.stroke()
      ctx.restore()
    }
  }

  return canvas
}

function drawTextLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  textAlign?: 'left' | 'center' | 'right'
) {
  if (textAlign === 'center') {
    ctx.textAlign = 'center'
    ctx.fillText(text, x + width / 2, y)
  } else if (textAlign === 'right') {
    ctx.textAlign = 'right'
    ctx.fillText(text, x + width, y)
  } else {
    ctx.textAlign = 'left'
    ctx.fillText(text, x, y)
  }
}

export function ExportDialog({ open, onOpenChange }: ExportDialogProps) {
  const { currentTemplate } = useEditorStore()
  const [format, setFormat] = useState<ExportFormat>('png')
  const [quality, setQuality] = useState<ExportQuality>('high')
  const [exportBothSides, setExportBothSides] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [exportComplete, setExportComplete] = useState(false)

  const handleExport = async () => {
    if (!currentTemplate) return

    setIsExporting(true)
    setExportComplete(false)

    try {
      const qualityMultiplier = qualityOptions.find(q => q.value === quality)?.multiplier || 1

      const sidesToExport = exportBothSides
        ? currentTemplate.sides
        : [currentTemplate.sides[useEditorStore.getState().currentSideIndex]]

      if (format === 'pdf') {
        // Dynamic import jspdf
        const { jsPDF } = await import('jspdf')
        
        // A4 landscape for tri-fold
        const pdf = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        })

        const pageWidth = pdf.internal.pageSize.getWidth()
        const pageHeight = pdf.internal.pageSize.getHeight()

        for (let sideIndex = 0; sideIndex < sidesToExport.length; sideIndex++) {
          const side = sidesToExport[sideIndex]

          if (sideIndex > 0) {
            pdf.addPage()
          }

          // Render to canvas with high quality for PDF
          const canvas = await renderSideToCanvas(side, qualityMultiplier, currentTemplate.format)

          // Convert to image and add to PDF
          const imgData = canvas.toDataURL('image/jpeg', 0.95)
          
          // Calculate dimensions to fit page with margins
          const margin = 5
          const availableWidth = pageWidth - margin * 2
          const availableHeight = pageHeight - margin * 2
          
          const canvasRatio = canvas.width / canvas.height
          const pageRatio = availableWidth / availableHeight
          
          let imgWidth, imgHeight
          if (canvasRatio > pageRatio) {
            imgWidth = availableWidth
            imgHeight = availableWidth / canvasRatio
          } else {
            imgHeight = availableHeight
            imgWidth = availableHeight * canvasRatio
          }
          
          const offsetX = margin + (availableWidth - imgWidth) / 2
          const offsetY = margin + (availableHeight - imgHeight) / 2

          pdf.addImage(imgData, 'JPEG', offsetX, offsetY, imgWidth, imgHeight)
        }

        pdf.save(`${currentTemplate.name.replace(/\s+/g, '_')}.pdf`)
      } else {
        // Export as images
        for (let sideIndex = 0; sideIndex < sidesToExport.length; sideIndex++) {
          const side = sidesToExport[sideIndex]

          const canvas = await renderSideToCanvas(side, qualityMultiplier)

          const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png'
          const dataUrl = canvas.toDataURL(mimeType, format === 'jpg' ? 0.92 : undefined)

          const link = document.createElement('a')
          const fileName = sidesToExport.length > 1
            ? `${currentTemplate.name.replace(/\s+/g, '_')}_${side.name || `side_${sideIndex + 1}`}.${format}`
            : `${currentTemplate.name.replace(/\s+/g, '_')}.${format}`
          link.download = fileName
          link.href = dataUrl
          link.click()

          if (sideIndex < sidesToExport.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 500))
          }
        }
      }

      setExportComplete(true)
      setTimeout(() => {
        setExportComplete(false)
      }, 3000)
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Exporter le depliant
          </DialogTitle>
          <DialogDescription>
            Choisissez le format et la qualite d&apos;export pour votre depliant tri-fold
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Format Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Format</Label>
            <RadioGroup value={format} onValueChange={(v) => setFormat(v as ExportFormat)}>
              <div className="grid gap-2">
                {formatOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      format === option.value
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-muted'
                    }`}
                  >
                    <RadioGroupItem value={option.value} className="sr-only" />
                    <option.icon className="w-5 h-5 text-muted-foreground" />
                    <div className="flex-1">
                      <div className="font-medium">{option.label}</div>
                      <div className="text-xs text-muted-foreground">{option.description}</div>
                    </div>
                    {format === option.value && (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    )}
                  </label>
                ))}
              </div>
            </RadioGroup>
          </div>

          <Separator />

          {/* Quality Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Qualite</Label>
            <RadioGroup value={quality} onValueChange={(v) => setQuality(v as ExportQuality)}>
              <div className="grid gap-2">
                {qualityOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      quality === option.value
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-muted'
                    }`}
                  >
                    <RadioGroupItem value={option.value} className="sr-only" />
                    <div className="flex-1">
                      <div className="font-medium">{option.label}</div>
                      <div className="text-xs text-muted-foreground">{option.description}</div>
                    </div>
                    {quality === option.value && (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    )}
                  </label>
                ))}
              </div>
            </RadioGroup>
          </div>

          <Separator />

          {/* Side Selection */}
          <div className="flex items-center gap-3">
            <Checkbox
              id="both-sides"
              checked={exportBothSides}
              onCheckedChange={(checked) => setExportBothSides(!!checked)}
            />
            <Label htmlFor="both-sides" className="text-sm cursor-pointer">
              Exporter les deux faces (Recto + Verso)
            </Label>
          </div>

          {/* Info */}
          <div className="bg-muted rounded-lg p-3 text-sm">
            <p className="text-muted-foreground">
              Chaque face sera exportee comme une image de 3 volets ({PANEL_WIDTH * 3}px x {PANEL_HEIGHT}px en standard).
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            Annuler
          </Button>
          <Button onClick={handleExport} disabled={isExporting} className="flex-1 gap-2">
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Export en cours...
              </>
            ) : exportComplete ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Telecharge!
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Exporter
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
