'use client'

import React, { useRef, useState, useCallback, useEffect } from 'react'
import type { BrochureElement } from '@/lib/templates'
import { useEditorStore } from '@/lib/editor-store'
import { RotateCw } from 'lucide-react'
import { getIcon } from '@/lib/icon-map'

interface CanvasElementProps {
  element: BrochureElement
  sideIndex: number
  panelIndex: number
  isSelected: boolean
  zoom: number
}

export function CanvasElement({ element, sideIndex, panelIndex, isSelected, zoom }: CanvasElementProps) {
  const { selectElement, updateElement, setCurrentPanel, currentPanelIndex, currentSideIndex } = useEditorStore()
  const elementRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [isRotating, setIsRotating] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 })
  const [rotateStart, setRotateStart] = useState({ angle: 0, startAngle: 0 })
  const [isEditing, setIsEditing] = useState(false)

  const scale = zoom / 100

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    // Always set the current panel first
    if (currentSideIndex !== sideIndex || currentPanelIndex !== panelIndex) {
      setCurrentPanel(sideIndex, panelIndex)
    }
    
    // Then select the element
    selectElement(element.id)
    
    if (e.detail === 2 && element.type === 'text') {
      setIsEditing(true)
      return
    }

    setIsDragging(true)
    setDragStart({ x: e.clientX - element.x * scale, y: e.clientY - element.y * scale })
  }, [element, selectElement, scale, setCurrentPanel, sideIndex, panelIndex, currentSideIndex, currentPanelIndex])

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging && !isEditing) {
      const newX = (e.clientX - dragStart.x) / scale
      const newY = (e.clientY - dragStart.y) / scale
      updateElement(sideIndex, panelIndex, element.id, { x: newX, y: newY })
    }
    if (isResizing) {
      const deltaX = (e.clientX - resizeStart.x) / scale
      const deltaY = (e.clientY - resizeStart.y) / scale
      const newWidth = Math.max(20, resizeStart.width + deltaX)
      const newHeight = Math.max(20, resizeStart.height + deltaY)
      updateElement(sideIndex, panelIndex, element.id, { width: newWidth, height: newHeight })
    }
  }, [isDragging, isResizing, isEditing, dragStart, resizeStart, scale, sideIndex, panelIndex, element.id, updateElement])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
    setIsResizing(false)
  }, [])

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsResizing(true)
    setResizeStart({ 
      x: e.clientX, 
      y: e.clientY, 
      width: element.width, 
      height: element.height 
    })
  }, [element.width, element.height])

  const handleRotateStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!elementRef.current) return
    
    const rect = elementRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    
    const startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI)
    
    setIsRotating(true)
    setRotateStart({ 
      angle: element.rotation || 0, 
      startAngle 
    })
  }, [element.rotation])

  const handleRotateMove = useCallback((e: MouseEvent) => {
    if (!isRotating || !elementRef.current) return
    
    const rect = elementRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    
    const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI)
    const deltaAngle = currentAngle - rotateStart.startAngle
    let newRotation = (rotateStart.angle + deltaAngle) % 360
    if (newRotation < 0) newRotation += 360
    
    // Snap to 15 degree increments when holding shift
    if (e.shiftKey) {
      newRotation = Math.round(newRotation / 15) * 15
    }
    
    updateElement(sideIndex, panelIndex, element.id, { rotation: Math.round(newRotation) })
  }, [isRotating, rotateStart, sideIndex, panelIndex, element.id, updateElement])

  useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp])

  useEffect(() => {
    if (isRotating) {
      const handleRotateUp = () => setIsRotating(false)
      window.addEventListener('mousemove', handleRotateMove)
      window.addEventListener('mouseup', handleRotateUp)
      return () => {
        window.removeEventListener('mousemove', handleRotateMove)
        window.removeEventListener('mouseup', handleRotateUp)
      }
    }
  }, [isRotating, handleRotateMove])

  const handleContentChange = useCallback((content: string) => {
    updateElement(sideIndex, panelIndex, element.id, { content })
  }, [sideIndex, panelIndex, element.id, updateElement])

  const handleBlur = useCallback(() => {
    setIsEditing(false)
  }, [])

  const renderShape = (el: BrochureElement) => {
    const shapeType = el.shapeType || 'rectangle'
    const bgColor = el.backgroundColor || '#FFD700'
    
    // SVG-based shapes
    const svgShapes: Record<string, React.ReactElement> = {
      'triangle': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,5 95,95 5,95" fill={bgColor} />
        </svg>
      ),
      'triangle-right': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="5,5 95,50 5,95" fill={bgColor} />
        </svg>
      ),
      'triangle-down': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="5,5 95,5 50,95" fill={bgColor} />
        </svg>
      ),
      'diamond': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,0 100,50 50,100 0,50" fill={bgColor} />
        </svg>
      ),
      'pentagon': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,0 100,38 82,100 18,100 0,38" fill={bgColor} />
        </svg>
      ),
      'hexagon': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="25,0 75,0 100,50 75,100 25,100 0,50" fill={bgColor} />
        </svg>
      ),
      'octagon': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="30,0 70,0 100,30 100,70 70,100 30,100 0,70 0,30" fill={bgColor} />
        </svg>
      ),
      'star': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,0 61,35 98,35 68,57 79,91 50,70 21,91 32,57 2,35 39,35" fill={bgColor} />
        </svg>
      ),
      'star-4': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,0 60,40 100,50 60,60 50,100 40,60 0,50 40,40" fill={bgColor} />
        </svg>
      ),
      'star-6': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,0 60,30 93,25 75,50 93,75 60,70 50,100 40,70 7,75 25,50 7,25 40,30" fill={bgColor} />
        </svg>
      ),
      'star-8': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,0 57,30 85,15 70,43 100,50 70,57 85,85 57,70 50,100 43,70 15,85 30,57 0,50 30,43 15,15 43,30" fill={bgColor} />
        </svg>
      ),
      'heart': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M50,88 C20,60 5,45 5,30 C5,15 20,5 35,5 C45,5 50,12 50,12 C50,12 55,5 65,5 C80,5 95,15 95,30 C95,45 80,60 50,88 Z" fill={bgColor} />
        </svg>
      ),
      'droplet': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M50,5 C50,5 85,45 85,65 C85,85 70,95 50,95 C30,95 15,85 15,65 C15,45 50,5 50,5 Z" fill={bgColor} />
        </svg>
      ),
      'leaf': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M50,5 C80,5 95,30 95,50 C95,75 75,95 50,95 C25,95 5,80 5,50 C5,30 25,5 50,5 Z M50,20 L50,80 M30,50 C40,40 60,40 70,50" fill={bgColor} />
        </svg>
      ),
      'flame': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M50,5 C60,20 80,35 80,60 C80,80 65,95 50,95 C35,95 20,80 20,60 C20,35 40,20 50,5 Z M50,40 C55,50 60,55 60,70 C60,80 55,85 50,85 C45,85 40,80 40,70 C40,55 45,50 50,40 Z" fill={bgColor} />
        </svg>
      ),
      'cloud': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="35" cy="60" rx="25" ry="20" fill={bgColor} />
          <ellipse cx="65" cy="60" rx="25" ry="20" fill={bgColor} />
          <ellipse cx="50" cy="45" rx="25" ry="20" fill={bgColor} />
        </svg>
      ),
      'moon': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M70,15 A40,40 0 1,1 70,85 A30,30 0 1,0 70,15 Z" fill={bgColor} />
        </svg>
      ),
      'sun': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="25" fill={bgColor} />
          <line x1="50" y1="5" x2="50" y2="15" stroke={bgColor} strokeWidth="4" />
          <line x1="50" y1="85" x2="50" y2="95" stroke={bgColor} strokeWidth="4" />
          <line x1="5" y1="50" x2="15" y2="50" stroke={bgColor} strokeWidth="4" />
          <line x1="85" y1="50" x2="95" y2="50" stroke={bgColor} strokeWidth="4" />
          <line x1="18" y1="18" x2="25" y2="25" stroke={bgColor} strokeWidth="4" />
          <line x1="75" y1="75" x2="82" y2="82" stroke={bgColor} strokeWidth="4" />
          <line x1="18" y1="82" x2="25" y2="75" stroke={bgColor} strokeWidth="4" />
          <line x1="75" y1="25" x2="82" y2="18" stroke={bgColor} strokeWidth="4" />
        </svg>
      ),
      'snowflake': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <line x1="50" y1="10" x2="50" y2="90" stroke={bgColor} strokeWidth="3" />
          <line x1="10" y1="50" x2="90" y2="50" stroke={bgColor} strokeWidth="3" />
          <line x1="22" y1="22" x2="78" y2="78" stroke={bgColor} strokeWidth="3" />
          <line x1="78" y1="22" x2="22" y2="78" stroke={bgColor} strokeWidth="3" />
          <circle cx="50" cy="50" r="8" fill={bgColor} />
        </svg>
      ),
      'wave': (
        <svg viewBox="0 0 100 50" className="w-full h-full" preserveAspectRatio="none">
          <path d="M0,25 Q12.5,0 25,25 T50,25 T75,25 T100,25 L100,50 L0,50 Z" fill={bgColor} />
        </svg>
      ),
      'mountain': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,10 90,90 10,90" fill={bgColor} />
          <polygon points="70,40 95,90 45,90" fill={bgColor} opacity="0.7" />
        </svg>
      ),
      'speech-bubble': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="5" y="5" width="90" height="70" rx="10" fill={bgColor} />
          <polygon points="20,75 35,75 25,95" fill={bgColor} />
        </svg>
      ),
      'speech-bubble-round': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="50" cy="40" rx="45" ry="35" fill={bgColor} />
          <polygon points="30,70 45,70 35,95" fill={bgColor} />
        </svg>
      ),
      'thought-bubble': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="50" cy="35" rx="40" ry="30" fill={bgColor} />
          <circle cx="25" cy="75" r="10" fill={bgColor} />
          <circle cx="15" cy="90" r="6" fill={bgColor} />
        </svg>
      ),
      'flag': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="10" y="10" width="3" height="80" fill={bgColor} />
          <polygon points="15,10 90,10 75,35 90,60 15,60" fill={bgColor} />
        </svg>
      ),
      'bookmark': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="15,5 85,5 85,95 50,70 15,95" fill={bgColor} />
        </svg>
      ),
      'ribbon': (
        <svg viewBox="0 0 100 40" className="w-full h-full" preserveAspectRatio="none">
          <polygon points="0,10 10,0 90,0 100,10 100,30 90,40 10,40 0,30" fill={bgColor} />
        </svg>
      ),
      'badge': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="45" fill={bgColor} />
        </svg>
      ),
      'chevron': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="0,0 75,0 100,50 75,100 0,100 25,50" fill={bgColor} />
        </svg>
      ),
      'play': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="20,10 80,50 20,90" fill={bgColor} />
        </svg>
      ),
      'pause': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="20" y="15" width="20" height="70" rx="3" fill={bgColor} />
          <rect x="60" y="15" width="20" height="70" rx="3" fill={bgColor} />
        </svg>
      ),
      'cross': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="35,0 65,0 65,35 100,35 100,65 65,65 65,100 35,100 35,65 0,65 0,35 35,35" fill={bgColor} />
        </svg>
      ),
      'plus': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="40" y="10" width="20" height="80" rx="3" fill={bgColor} />
          <rect x="10" y="40" width="80" height="20" rx="3" fill={bgColor} />
        </svg>
      ),
      'arrow-right': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="0,30 60,30 60,10 100,50 60,90 60,70 0,70" fill={bgColor} />
        </svg>
      ),
      'arrow-left': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="100,30 40,30 40,10 0,50 40,90 40,70 100,70" fill={bgColor} />
        </svg>
      ),
      'arrow-up': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="30,100 30,40 10,40 50,0 90,40 70,40 70,100" fill={bgColor} />
        </svg>
      ),
      'arrow-down': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="30,0 30,60 10,60 50,100 90,60 70,60 70,0" fill={bgColor} />
        </svg>
      ),
      'arrow-double': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="0,50 25,25 25,40 75,40 75,25 100,50 75,75 75,60 25,60 25,75" fill={bgColor} />
        </svg>
      ),
      'arrow-curved': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M10,70 Q10,30 50,30 L50,15 L90,40 L50,65 L50,45 Q25,45 25,70 Z" fill={bgColor} />
        </svg>
      ),
      'arrow-corner': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M15,15 L15,55 L55,55 L55,45 L85,65 L55,85 L55,75 L5,75 L5,15 Z" fill={bgColor} />
        </svg>
      ),
      'callout': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="5" y="5" width="90" height="65" rx="8" fill={bgColor} />
          <polygon points="70,70 85,95 55,70" fill={bgColor} />
        </svg>
      ),
      'line': (
        <svg viewBox="0 0 100 10" className="w-full h-full" preserveAspectRatio="none">
          <rect x="0" y="3" width="100" height="4" fill={bgColor} />
        </svg>
      ),
      'line-dashed': (
        <svg viewBox="0 0 100 10" className="w-full h-full" preserveAspectRatio="none">
          <line x1="0" y1="5" x2="100" y2="5" stroke={bgColor} strokeWidth="4" strokeDasharray="10,5" />
        </svg>
      ),
      // Polygones avances (10)
      'heptagon': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,5 89,23 93,67 71,93 29,93 7,67 11,23" fill={bgColor} />
        </svg>
      ),
      'nonagon': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,5 85,19 97,50 85,81 50,95 15,81 3,50 15,19" fill={bgColor} />
        </svg>
      ),
      'decagon': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,2 81,11 95,35 89,61 69,82 31,88 11,68 3,39 19,13" fill={bgColor} />
        </svg>
      ),
      'gear': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="25" fill={bgColor} />
          <circle cx="50" cy="50" r="15" fill="white" />
          <g fill={bgColor}>
            <polygon points="50,5 57,20 43,20" />
            <polygon points="50,95 57,80 43,80" />
            <polygon points="5,50 20,57 20,43" />
            <polygon points="95,50 80,57 80,43" />
            <polygon points="18,18 28,32 20,28" />
            <polygon points="82,82 72,68 80,72" />
            <polygon points="18,82 28,68 20,72" />
            <polygon points="82,18 72,32 80,28" />
          </g>
        </svg>
      ),
      'infinity': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M25,50 Q10,30 25,30 Q40,30 50,50 Q40,70 25,70 Q10,70 25,50 M75,50 Q60,30 75,30 Q90,30 75,50 Q90,70 75,70 Q60,70 75,50" fill="none" stroke={bgColor} strokeWidth="8" />
        </svg>
      ),
      'spiral': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M50,10 Q50,10 90,50 Q90,50 50,90 Q50,90 10,50 Q10,50 50,10 Q50,10 85,45 Q85,45 50,85 Q50,85 15,50" fill="none" stroke={bgColor} strokeWidth="4" />
        </svg>
      ),
      'cross-bold': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="40" y="10" width="20" height="80" fill={bgColor} />
          <rect x="10" y="40" width="80" height="20" fill={bgColor} />
        </svg>
      ),
      'x-mark': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <line x1="15" y1="15" x2="85" y2="85" stroke={bgColor} strokeWidth="8" strokeLinecap="round" />
          <line x1="85" y1="15" x2="15" y2="85" stroke={bgColor} strokeWidth="8" strokeLinecap="round" />
        </svg>
      ),
      'bracket-left': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M75,15 L25,15 L25,85 L75,85" fill="none" stroke={bgColor} strokeWidth="6" />
        </svg>
      ),
      'bracket-right': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M25,15 L75,15 L75,85 L25,85" fill="none" stroke={bgColor} strokeWidth="6" />
        </svg>
      ),
      // UI / Tech (10)
      'cursor': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="10,10 30,30 30,70 40,70 40,30 70,10" fill={bgColor} />
        </svg>
      ),
      'wifi-icon': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="8" fill={bgColor} />
          <path d="M50,50 A25,25 0 0,1 75,75" fill="none" stroke={bgColor} strokeWidth="6" />
          <path d="M50,50 A40,40 0 0,1 90,90" fill="none" stroke={bgColor} strokeWidth="6" />
        </svg>
      ),
      'battery': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="10" y="30" width="80" height="40" rx="4" fill="none" stroke={bgColor} strokeWidth="3" />
          <rect x="90" y="40" width="8" height="20" fill={bgColor} />
          <rect x="15" y="35" width="50" height="30" fill={bgColor} />
        </svg>
      ),
      'signal': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="20" y="70" width="12" height="20" fill={bgColor} />
          <rect x="40" y="50" width="12" height="40" fill={bgColor} />
          <rect x="60" y="30" width="12" height="60" fill={bgColor} />
          <rect x="80" y="10" width="12" height="80" fill={bgColor} />
        </svg>
      ),
      'qr-frame': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="10" y="10" width="80" height="80" fill="none" stroke={bgColor} strokeWidth="3" />
          <rect x="15" y="15" width="20" height="20" fill={bgColor} />
          <rect x="65" y="15" width="20" height="20" fill={bgColor} />
          <rect x="15" y="65" width="20" height="20" fill={bgColor} />
        </svg>
      ),
      'folder': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M10,30 L10,85 Q10,90 15,90 L85,90 Q90,90 90,85 L90,35 Q90,30 85,30 L45,30 L35,20 Q30,15 25,15 L15,15 Q10,15 10,20 Z" fill={bgColor} />
        </svg>
      ),
      'link-chain': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="25" y="35" width="25" height="30" rx="8" fill="none" stroke={bgColor} strokeWidth="4" />
          <rect x="50" y="35" width="25" height="30" rx="8" fill="none" stroke={bgColor} strokeWidth="4" />
        </svg>
      ),
      'lock': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="20" y="50" width="60" height="40" rx="4" fill={bgColor} />
          <path d="M35,50 L35,30 Q35,20 50,20 Q65,20 65,30 L65,50" fill="none" stroke={bgColor} strokeWidth="4" />
          <circle cx="50" cy="70" r="5" fill="white" />
        </svg>
      ),
      'bell': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M50,15 C60,15 70,25 70,35 L70,55 L30,55 L30,35 C30,25 40,15 50,15 M35,55 L35,60 C35,65 42,70 50,70 C58,70 65,65 65,60 L65,55" fill={bgColor} />
        </svg>
      ),
      'code-bracket': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M35,25 L15,50 L35,75" fill="none" stroke={bgColor} strokeWidth="4" strokeLinecap="round" />
          <path d="M65,25 L85,50 L65,75" fill="none" stroke={bgColor} strokeWidth="4" strokeLinecap="round" />
          <line x1="50" y1="20" x2="50" y2="80" stroke={bgColor} strokeWidth="3" />
        </svg>
      ),
      // Nature (10)
      'tree': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="50,10 30,35 50,35 35,55 50,55 25,85 75,85 60,55 75,55 70,35 50,35" fill={bgColor} />
          <rect x="45" y="85" width="10" height="15" fill={bgColor} />
        </svg>
      ),
      'flower': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="10" fill={bgColor} />
          <circle cx="50" cy="20" r="12" fill={bgColor} />
          <circle cx="80" cy="35" r="12" fill={bgColor} />
          <circle cx="75" cy="65" r="12" fill={bgColor} />
          <circle cx="25" cy="65" r="12" fill={bgColor} />
          <circle cx="20" cy="35" r="12" fill={bgColor} />
        </svg>
      ),
      'bird': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="50" cy="50" rx="15" ry="12" fill={bgColor} />
          <polygon points="65,48 85,40 85,56" fill={bgColor} />
          <circle cx="60" cy="48" r="3" fill="white" />
        </svg>
      ),
      'fish': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="50" cy="50" rx="20" ry="15" fill={bgColor} />
          <polygon points="70,50 90,40 90,60" fill={bgColor} />
          <circle cx="60" cy="48" r="3" fill="white" />
        </svg>
      ),
      'butterfly': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="40" cy="35" rx="12" ry="18" fill={bgColor} />
          <ellipse cx="60" cy="35" rx="12" ry="18" fill={bgColor} />
          <ellipse cx="40" cy="65" rx="12" ry="18" fill={bgColor} />
          <ellipse cx="60" cy="65" rx="12" ry="18" fill={bgColor} />
          <line x1="50" y1="30" x2="50" y2="70" stroke={bgColor} strokeWidth="2" />
        </svg>
      ),
      'mushroom': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="50" cy="35" rx="25" ry="20" fill={bgColor} />
          <rect x="45" y="50" width="10" height="35" fill={bgColor} />
          <circle cx="35" cy="40" r="3" fill="white" />
          <circle cx="55" cy="45" r="3" fill="white" />
          <circle cx="65" cy="35" r="3" fill="white" />
        </svg>
      ),
      'cactus': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="40" y="40" width="20" height="45" fill={bgColor} />
          <rect x="20" y="55" width="15" height="20" fill={bgColor} />
          <rect x="65" y="60" width="15" height="15" fill={bgColor} />
          <circle cx="50" cy="50" r="2" fill="white" />
          <circle cx="50" cy="65" r="2" fill="white" />
          <circle cx="50" cy="80" r="2" fill="white" />
        </svg>
      ),
      'palm-tree': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="45" y="50" width="10" height="40" fill={bgColor} />
          <polygon points="50,40 35,50 40,55 50,45 60,55 65,50" fill={bgColor} />
          <polygon points="50,35 30,45 38,48 50,38 62,48 70,45" fill={bgColor} />
          <polygon points="50,30 25,40 36,43 50,33 64,43 75,40" fill={bgColor} />
        </svg>
      ),
      'shell': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="50" cy="60" rx="30" ry="25" fill={bgColor} />
          <path d="M50,35 Q40,40 40,55 M50,35 Q50,40 50,55 M50,35 Q60,40 60,55" stroke={bgColor} strokeWidth="2" fill="none" />
        </svg>
      ),
      'feather': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M50,20 Q45,40 48,60 Q50,80 50,95" fill="none" stroke={bgColor} strokeWidth="2" />
          <path d="M50,25 Q35,35 35,55 Q35,75 50,90" fill={bgColor} />
          <path d="M50,25 Q65,35 65,55 Q65,75 50,90" fill={bgColor} opacity="0.7" />
        </svg>
      ),
      // Architecture / Decoration (10)
      'arch': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M20,85 Q20,35 50,20 Q80,35 80,85" fill="none" stroke={bgColor} strokeWidth="4" />
          <line x1="20" y1="85" x2="80" y2="85" stroke={bgColor} strokeWidth="3" />
        </svg>
      ),
      'dome': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <ellipse cx="50" cy="50" rx="35" ry="30" fill={bgColor} />
          <line x1="15" y1="80" x2="85" y2="80" stroke={bgColor} strokeWidth="2" />
        </svg>
      ),
      'column': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="35" y="15" width="30" height="65" fill={bgColor} />
          <rect x="30" y="15" width="40" height="8" fill={bgColor} />
          <rect x="30" y="77" width="40" height="8" fill={bgColor} />
        </svg>
      ),
      'frame-ornate': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <rect x="15" y="15" width="70" height="70" fill="none" stroke={bgColor} strokeWidth="3" />
          <polygon points="20,20 30,20 20,30" fill={bgColor} />
          <polygon points="80,20 70,20 80,30" fill={bgColor} />
          <polygon points="20,80 30,80 20,70" fill={bgColor} />
          <polygon points="80,80 70,80 80,70" fill={bgColor} />
        </svg>
      ),
      'fleur-de-lis': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M50,10 L50,70 L40,85 L50,75 L60,85 L50,70 M50,10 L35,40 L30,35 L45,30 M50,10 L65,40 L70,35 L55,30" fill={bgColor} />
        </svg>
      ),
      'shield-ornate': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M50,10 L25,30 L25,55 Q25,80 50,90 Q75,80 75,55 L75,30 Z" fill={bgColor} />
          <circle cx="50" cy="50" r="8" fill="white" />
        </svg>
      ),
      'crown': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="20,70 35,40 50,55 65,40 80,70" fill={bgColor} />
          <rect x="20" y="70" width="60" height="15" fill={bgColor} />
          <circle cx="35" cy="35" r="5" fill={bgColor} />
          <circle cx="50" cy="20" r="6" fill={bgColor} />
          <circle cx="65" cy="35" r="5" fill={bgColor} />
        </svg>
      ),
      'anchor': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <line x1="50" y1="15" x2="50" y2="65" stroke={bgColor} strokeWidth="3" />
          <path d="M40,65 Q30,75 20,75 Q20,85 50,85 Q80,85 80,75 Q70,75 60,65" fill={bgColor} />
          <circle cx="50" cy="15" r="6" fill={bgColor} />
        </svg>
      ),
      'compass': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="35" fill="none" stroke={bgColor} strokeWidth="2" />
          <polygon points="50,15 55,45 50,50 45,45" fill={bgColor} />
          <polygon points="85,50 55,55 50,50 55,45" fill={bgColor} opacity="0.7" />
          <circle cx="50" cy="50" r="5" fill={bgColor} />
        </svg>
      ),
      'lightning-bolt': (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="55,15 30,50 50,50 35,95 70,45 50,45" fill={bgColor} />
        </svg>
      ),
    }
    
    // Return SVG shape if available
    if (svgShapes[shapeType]) {
      return svgShapes[shapeType]
    }
    
    // Default to rectangle/basic shapes with CSS
    return (
      <div
        className="w-full h-full bg-cover bg-center"
        style={{
          backgroundColor: el.backgroundImage ? undefined : bgColor,
          backgroundImage: el.backgroundImage ? `url(${el.backgroundImage})` : undefined,
          borderRadius: el.borderRadius,
        }}
      />
    )
  }

  const renderContent = () => {
    switch (element.type) {
      case 'text':
        if (isEditing) {
          return (
            <textarea
              autoFocus
              defaultValue={element.content}
              onBlur={(e) => {
                handleContentChange(e.target.value)
                handleBlur()
              }}
              className="w-full h-full bg-transparent border-none outline-none resize-none"
              style={{
                fontSize: element.fontSize,
                fontWeight: element.fontWeight,
                color: element.color,
                fontFamily: element.fontFamily,
                textAlign: element.textAlign,
              }}
            />
          )
        }
        return (
          <div
            className="w-full h-full overflow-hidden"
            style={{
              fontSize: element.fontSize,
              fontWeight: element.fontWeight,
              color: element.color,
              fontFamily: element.fontFamily,
              textAlign: element.textAlign,
              lineHeight: 1.2,
            }}
          >
            {element.content}
          </div>
        )
      case 'shape':
        return renderShape(element)
      case 'image':
        return element.imageUrl || element.src ? (
          <img
            src={element.imageUrl || element.src}
            alt=""
            className="w-full h-full object-cover"
            style={{ borderRadius: element.borderRadius }}
            crossOrigin="anonymous"
          />
        ) : (
          <div 
            className="w-full h-full bg-muted/80 border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center text-muted-foreground gap-1"
            style={{ borderRadius: element.borderRadius }}
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs">Cliquer pour ajouter</span>
          </div>
        )
      case 'icon': {
        const Icon = getIcon(element.iconName)
        return (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{ color: element.color }}
          >
            {Icon ? (
              <Icon className="w-full h-full" strokeWidth={1.5} />
            ) : (
              <span className="text-xs text-muted-foreground">Icon not found</span>
            )}
          </div>
        )
      }
      case 'decorative':
        if (element.decorativeType === 'divider-line') {
          return (
            <div 
              className="w-full h-full"
              style={{ backgroundColor: element.backgroundColor }}
            />
          )
        }
        if (element.decorativeType === 'divider-dots') {
          return (
            <div className="w-full h-full flex items-center justify-center gap-2">
              {[...Array(5)].map((_, i) => (
                <div 
                  key={i}
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: element.backgroundColor }}
                />
              ))}
            </div>
          )
        }
        if (element.decorativeType === 'badge') {
          return (
            <div 
              className="w-full h-full rounded-full flex items-center justify-center"
              style={{ backgroundColor: element.backgroundColor }}
            >
              <svg className="w-1/2 h-1/2" fill="currentColor" viewBox="0 0 24 24" style={{ color: element.color }}>
                <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
          )
        }
        if (element.decorativeType === 'ribbon') {
          return (
            <div 
              className="w-full h-full flex items-center justify-center text-sm font-bold"
              style={{ backgroundColor: element.backgroundColor, color: element.color }}
            >
              SPECIAL
            </div>
          )
        }
        if (element.decorativeType === 'corner') {
          return (
            <svg viewBox="0 0 100 100" className="w-full h-full" style={{ fill: element.backgroundColor }}>
              <path d="M0 0 L100 0 L100 100 Z" />
            </svg>
          )
        }
        if (element.decorativeType === 'wave') {
          return (
            <svg viewBox="0 0 280 50" className="w-full h-full" preserveAspectRatio="none" style={{ fill: element.backgroundColor }}>
              <path d="M0 25 Q 35 0 70 25 T 140 25 T 210 25 T 280 25 L 280 50 L 0 50 Z" />
            </svg>
          )
        }
        return null
      case 'freehand':
        return (
          <svg className="w-full h-full" viewBox={`0 0 ${element.width} ${element.height}`} preserveAspectRatio="none">
            {element.freehandType === 'freehand' && (
              <polyline
                points={(element.points || []).map((p: any) => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke={element.color}
                strokeWidth={element.strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {element.freehandType === 'shape' && element.shapeType && (
              <>
                {element.shapeType === 'rectangle' && (
                  <rect
                    x="5%"
                    y="5%"
                    width="90%"
                    height="90%"
                    fill="none"
                    stroke={element.color}
                    strokeWidth={element.strokeWidth}
                  />
                )}
                {element.shapeType === 'circle' && (
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    fill="none"
                    stroke={element.color}
                    strokeWidth={element.strokeWidth}
                  />
                )}
                {element.shapeType === 'triangle' && (
                  <polygon
                    points="50%,5% 95%,90% 5%,90%"
                    fill="none"
                    stroke={element.color}
                    strokeWidth={element.strokeWidth}
                  />
                )}
                {element.shapeType === 'line' && (
                  <line
                    x1="5%"
                    y1="50%"
                    x2="95%"
                    y2="50%"
                    stroke={element.color}
                    strokeWidth={element.strokeWidth}
                    strokeLinecap="round"
                  />
                )}
                {element.shapeType === 'trapezoid' && (
                  <polygon
                    points="20%,15% 80%,15% 95%,85% 5%,85%"
                    fill="none"
                    stroke={element.color}
                    strokeWidth={element.strokeWidth}
                  />
                )}
                {element.shapeType === 'pentagon' && (
                  <polygon
                    points="50%,5% 100%,38% 82%,95% 18%,95% 0%,38%"
                    fill="none"
                    stroke={element.color}
                    strokeWidth={element.strokeWidth}
                  />
                )}
              </>
            )}
          </svg>
        )
      case 'clip-path':
        // If imageUrl exists, clip the image; otherwise, show colored div
        if (element.imageUrl) {
          return (
            <img
              src={element.imageUrl}
              alt="Clipped image"
              className="w-full h-full object-cover"
              style={{
                clipPath: element.clipPath,
              }}
            />
          )
        }
        return (
          <div
            className="w-full h-full"
            style={{
              backgroundColor: element.backgroundColor,
              clipPath: element.clipPath,
            }}
          />
        )
      default:
        return null
    }
  }

  return (
    <div
      ref={elementRef}
      className={`absolute cursor-move ${isSelected ? 'ring-2 ring-primary ring-offset-1' : ''}`}
      style={{
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
        zIndex: element.zIndex || 1,
        opacity: (element.opacity ?? 100) / 100,
      }}
      onMouseDown={handleMouseDown}
    >
      {renderContent()}
      
      {isSelected && !isEditing && (
        <>
          {/* Resize handle */}
          <div
            className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-primary rounded-full cursor-se-resize"
            onMouseDown={handleResizeStart}
          />
          {/* Rotation handle */}
          <div
            className="absolute -top-8 left-1/2 -translate-x-1/2 flex flex-col items-center"
            onMouseDown={handleRotateStart}
          >
            <div className="w-px h-4 bg-primary" />
            <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center cursor-grab active:cursor-grabbing">
              <RotateCw className="w-3 h-3 text-primary-foreground" />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
