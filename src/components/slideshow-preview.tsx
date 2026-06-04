'use client'

import { useState, useEffect, useCallback } from 'react'
import { useEditorStore } from '@/lib/editor-store'
import { documentFormats } from '@/lib/templates'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
} from 'lucide-react'

interface SlideshowPreviewProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SlideshowPreview({ open, onOpenChange }: SlideshowPreviewProps) {
  const { 
    currentTemplate, 
    slideshowConfig, 
    pageConfigs,
  } = useEditorStore()

  const [currentPageIndex, setCurrentPageIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [transitionState, setTransitionState] = useState<'idle' | 'exiting' | 'entering'>('idle')

  // Get current page config
  const getCurrentPageConfig = useCallback((pageIndex: number) => {
    if (!currentTemplate) return { duration: 5, transition: 'fade' as const }
    const side = currentTemplate.sides[pageIndex]
    const config = side ? pageConfigs[side.id] : {}
    return {
      duration: config?.duration || slideshowConfig.defaultDuration,
      transition: config?.transition || slideshowConfig.defaultTransition,
    }
  }, [currentTemplate, pageConfigs, slideshowConfig])

  // Auto-play timer
  useEffect(() => {
    if (!open || !isPlaying || !currentTemplate) return

    const pageConfig = getCurrentPageConfig(currentPageIndex)
    const duration = pageConfig.duration * 1000 // Convert to ms
    const interval = 50 // Update progress every 50ms
    let elapsed = 0

    const timer = setInterval(() => {
      elapsed += interval
      const newProgress = (elapsed / duration) * 100

      if (newProgress >= 100) {
        // Move to next page
        const nextIndex = currentPageIndex + 1
        if (nextIndex >= currentTemplate.sides.length) {
          if (slideshowConfig.loop) {
            goToPage(0)
          } else {
            setIsPlaying(false)
          }
        } else {
          goToPage(nextIndex)
        }
      } else {
        setProgress(newProgress)
      }
    }, interval)

    return () => clearInterval(timer)
  }, [open, isPlaying, currentPageIndex, currentTemplate, slideshowConfig, getCurrentPageConfig])

  // Reset when opening
  useEffect(() => {
    if (open) {
      setCurrentPageIndex(0)
      setProgress(0)
      setIsPlaying(slideshowConfig.autoPlay)
      setTransitionState('idle')
    }
  }, [open, slideshowConfig.autoPlay])

  // Go to specific page with transition
  const goToPage = useCallback((index: number) => {
    if (!currentTemplate || index < 0 || index >= currentTemplate.sides.length) return
    
    const pageConfig = getCurrentPageConfig(currentPageIndex)
    
    if (pageConfig.transition === 'none') {
      setCurrentPageIndex(index)
      setProgress(0)
    } else {
      setTransitionState('exiting')
      setTimeout(() => {
        setCurrentPageIndex(index)
        setProgress(0)
        setTransitionState('entering')
        setTimeout(() => {
          setTransitionState('idle')
        }, slideshowConfig.transitionDuration)
      }, slideshowConfig.transitionDuration / 2)
    }
  }, [currentTemplate, currentPageIndex, getCurrentPageConfig, slideshowConfig.transitionDuration])

  // Navigation
  const goNext = useCallback(() => {
    if (!currentTemplate) return
    const nextIndex = currentPageIndex + 1
    if (nextIndex < currentTemplate.sides.length) {
      goToPage(nextIndex)
    } else if (slideshowConfig.loop) {
      goToPage(0)
    }
  }, [currentTemplate, currentPageIndex, slideshowConfig.loop, goToPage])

  const goPrevious = useCallback(() => {
    if (!currentTemplate) return
    const prevIndex = currentPageIndex - 1
    if (prevIndex >= 0) {
      goToPage(prevIndex)
    } else if (slideshowConfig.loop) {
      goToPage(currentTemplate.sides.length - 1)
    }
  }, [currentTemplate, currentPageIndex, slideshowConfig.loop, goToPage])

  // Keyboard controls
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault()
          goPrevious()
          break
        case 'ArrowRight':
        case ' ':
          e.preventDefault()
          goNext()
          break
        case 'Escape':
          onOpenChange(false)
          break
        case 'p':
          setIsPlaying(prev => !prev)
          break
        case 'f':
          setIsFullscreen(prev => !prev)
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, goNext, goPrevious, onOpenChange])

  if (!currentTemplate) return null

  const currentSide = currentTemplate.sides[currentPageIndex]
  const currentPanel = currentSide?.panels[0] // Use first panel for preview
  const formatConfig = documentFormats.find(f => f.id === currentTemplate.format) || documentFormats[0]
  const pageConfig = getCurrentPageConfig(currentPageIndex)

  // Calculate transition styles
  const getTransitionStyles = () => {
    const transition = pageConfig.transition
    const duration = slideshowConfig.transitionDuration

    if (transition === 'none' || transitionState === 'idle') {
      return { opacity: 1, transform: 'none' }
    }

    const isExiting = transitionState === 'exiting'

    switch (transition) {
      case 'fade':
        return {
          opacity: isExiting ? 0 : 1,
          transition: `opacity ${duration / 2}ms ease-in-out`,
        }
      case 'slide':
        return {
          transform: isExiting ? 'translateX(-100%)' : (transitionState === 'entering' ? 'translateX(0)' : 'translateX(100%)'),
          transition: `transform ${duration / 2}ms ease-in-out`,
        }
      case 'zoom':
        return {
          opacity: isExiting ? 0 : 1,
          transform: isExiting ? 'scale(0.8)' : 'scale(1)',
          transition: `opacity ${duration / 2}ms ease-in-out, transform ${duration / 2}ms ease-in-out`,
        }
      default:
        return {}
    }
  }

  const pageRadius = pageConfigs[currentSide?.id]?.borderRadius || 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "p-0 gap-0 bg-black border-none overflow-hidden flex flex-col",
          isFullscreen ? "max-w-none w-screen h-screen rounded-none fixed inset-0 m-0" : "max-w-4xl w-[90vw] h-[80vh]"
        )}
      >
        {/* Close button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 right-4 z-50 text-white hover:bg-white/20"
          onClick={() => onOpenChange(false)}
        >
          <X className="w-5 h-5" />
        </Button>

        {/* Fullscreen toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 right-14 z-50 text-white hover:bg-white/20"
          onClick={() => setIsFullscreen(!isFullscreen)}
        >
          {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
        </Button>

        {/* Page counter */}
        <div className="absolute top-4 left-4 z-50 text-white/80 text-sm">
          {currentPageIndex + 1} / {currentTemplate.sides.length}
        </div>

        {/* Main content */}
        <div className={cn(
          "flex items-center justify-center relative overflow-hidden bg-black",
          isFullscreen ? "w-full h-full flex-1" : "flex-1"
        )}>
          {/* Navigation arrows */}
          {slideshowConfig.showControls && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="absolute left-4 z-40 text-white hover:bg-white/20 h-12 w-12"
                onClick={goPrevious}
                disabled={!slideshowConfig.loop && currentPageIndex === 0}
              >
                <ChevronLeft className="w-8 h-8" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-4 z-40 text-white hover:bg-white/20 h-12 w-12"
                onClick={goNext}
                disabled={!slideshowConfig.loop && currentPageIndex === currentTemplate.sides.length - 1}
              >
                <ChevronRight className="w-8 h-8" />
              </Button>
            </>
          )}

          {/* Page content */}
          <div 
            className="relative overflow-hidden"
            style={{
              ...getTransitionStyles(),
              borderRadius: pageRadius,
            }}
          >
            {currentSide && (
              <div
                className="flex shadow-2xl"
                style={{
                  transform: `scale(${isFullscreen ? 1.2 : 0.6})`,
                  transformOrigin: 'center center',
                  borderRadius: pageRadius,
                  overflow: 'hidden',
                }}
              >
                {currentSide.panels.map((panel, panelIndex) => (
                  <div
                    key={panel.id}
                    className="relative"
                    style={{
                      width: formatConfig.panelWidth,
                      height: formatConfig.panelHeight,
                      backgroundColor: panel.backgroundColor,
                    }}
                  >
                    {/* Background image */}
                    {panel.backgroundImage && (
                      <div 
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                          backgroundImage: `url(${panel.backgroundImage})`,
                          opacity: panel.backgroundOpacity || 1,
                        }}
                      />
                    )}

                    {/* Elements */}
                    {panel.elements.map((element) => (
                      <div
                        key={element.id}
                        className="absolute"
                        style={{
                          left: element.x,
                          top: element.y,
                          width: element.width,
                          height: element.height,
                          transform: `rotate(${element.rotation || 0}deg)`,
                        }}
                      >
                        {element.type === 'text' && (
                          <div
                            style={{
                              fontSize: element.fontSize,
                              fontWeight: element.fontWeight,
                              fontFamily: element.fontFamily,
                              color: element.color,
                              textAlign: element.textAlign,
                              lineHeight: element.lineHeight || 1.4,
                              letterSpacing: element.letterSpacing,
                            }}
                          >
                            {element.content}
                          </div>
                        )}
                        {element.type === 'shape' && (
                          <div
                            className="w-full h-full"
                            style={{
                              backgroundColor: element.backgroundColor,
                              borderRadius: element.borderRadius,
                              border: element.borderWidth ? `${element.borderWidth}px solid ${element.borderColor}` : undefined,
                              opacity: element.opacity,
                            }}
                          />
                        )}
                        {element.type === 'image' && element.src && (
                          <img
                            src={element.src}
                            alt=""
                            className="w-full h-full object-cover"
                            style={{
                              borderRadius: element.borderRadius,
                              opacity: element.opacity,
                            }}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Controls bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          {/* Progress bar */}
          {slideshowConfig.showProgress && (
            <div className="mb-4">
              <Progress value={progress} className="h-1 bg-white/20" />
            </div>
          )}

          {/* Control buttons */}
          {slideshowConfig.showControls && (
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20"
                onClick={() => goToPage(0)}
              >
                <SkipBack className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20 h-12 w-12"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20"
                onClick={() => goToPage(currentTemplate.sides.length - 1)}
              >
                <SkipForward className="w-5 h-5" />
              </Button>
            </div>
          )}

          {/* Page indicators */}
          <div className="flex items-center justify-center gap-2 mt-4">
            {currentTemplate.sides.map((side, index) => (
              <button
                key={side.id}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  currentPageIndex === index ? "bg-white w-4" : "bg-white/40 hover:bg-white/60"
                )}
                onClick={() => goToPage(index)}
              />
            ))}
          </div>

          {/* Keyboard hints */}
          <div className="text-center mt-3 text-white/50 text-xs">
            Fleches pour naviguer | Espace pour avancer | P pour pause | F pour plein ecran | Echap pour quitter
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
