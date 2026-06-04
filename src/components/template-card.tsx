'use client'

import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Eye, Edit2 } from 'lucide-react'
import type { BrochureTemplate } from '@/lib/templates'

interface TemplateCardProps {
  template: BrochureTemplate
  onSelect: (template: BrochureTemplate) => void
  onPreview: (template: BrochureTemplate) => void
}

export function TemplateCard({ template, onSelect, onPreview }: TemplateCardProps) {
  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-border/50">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {template.thumbnail.startsWith('http') ? (
          <Image
            src={template.thumbnail}
            alt={template.name}
            fill
            priority
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div 
            className="w-full h-full flex items-center justify-center"
            style={{ backgroundColor: template.primaryColor }}
          >
            <span className="text-4xl font-bold text-white/80">{template.name.charAt(0)}</span>
          </div>
        )}
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <div className="flex gap-2">
            <Button 
              size="sm" 
              variant="secondary"
              className="flex-1 bg-white/90 hover:bg-white text-foreground"
              onClick={() => onPreview(template)}
            >
              <Eye className="w-4 h-4 mr-1" />
              Apercu
            </Button>
            <Button 
              size="sm" 
              className="flex-1 bg-primary hover:bg-primary/90"
              onClick={() => onSelect(template)}
            >
              <Edit2 className="w-4 h-4 mr-1" />
              Utiliser
            </Button>
          </div>
        </div>

        <div className="absolute top-3 left-3 flex gap-2">
          <Badge 
            variant="secondary" 
            className="bg-white/90 text-foreground text-xs font-medium"
          >
            Tri-fold
          </Badge>
        </div>

        <div className="absolute top-3 right-3 flex gap-1">
          <div 
            className="w-4 h-4 rounded-full border-2 border-white shadow-md"
            style={{ backgroundColor: template.primaryColor }}
          />
          <div 
            className="w-4 h-4 rounded-full border-2 border-white shadow-md"
            style={{ backgroundColor: template.secondaryColor }}
          />
        </div>
      </div>
      
      <CardContent className="p-4">
        <h3 className="font-semibold text-foreground mb-1 truncate">{template.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{template.description}</p>
      </CardContent>
    </Card>
  )
}
