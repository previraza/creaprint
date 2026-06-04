'use client'

import { useState, useMemo } from 'react'
import { useEditorStore } from '@/lib/editor-store'
import { searchIcons, getIcon, getTotalPages } from '@/lib/icon-map'
import type { IconName } from '@/lib/icon-map'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { FreehandDrawDialog } from './freehand-draw-dialog'
import {
  Type,
  Square,
  Circle,
  Triangle,
  Star,
  Image as ImageIcon,
  Hexagon,
  Minus,
  ArrowRight,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Globe,
  Clock,
  Calendar,
  Users,
  Award,
  BookOpen,
  GraduationCap,
  Heart,
  Sparkles,
  Zap,
  Target,
  TrendingUp,
  Shield,
  Lightbulb,
  MessageCircle,
  Search,
  Pen,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  CornerDownRight,
  MessageSquare,
  Flag,
  Bookmark,
  Smile,
  Octagon,
  Diamond,
  Pentagon,
  RectangleHorizontal,
  Droplet,
  CloudLightning,
  Moon,
  Sun,
  Flame,
  Leaf,
  Play,
  Pause,
  Mountain,
  Waves,
  Snowflake,
  Crop,
  Plus,
} from 'lucide-react'
import type { BrochureElement } from '@/lib/templates'
import type { Point, RecognizedShape } from '@/lib/shape-recognition'

const TEXT_PRESETS = [
  { label: 'Titre Principal', fontSize: 48, fontWeight: 'bold', content: 'Titre Principal' },
  { label: 'Sous-titre', fontSize: 32, fontWeight: 'semibold', content: 'Sous-titre' },
  { label: 'Titre de Section', fontSize: 24, fontWeight: 'bold', content: 'Titre de Section' },
  { label: 'Paragraphe', fontSize: 14, fontWeight: 'normal', content: 'Ajoutez votre texte ici. Cliquez pour modifier le contenu.' },
  { label: 'Texte en vedette', fontSize: 18, fontWeight: 'medium', content: 'Texte en vedette' },
  { label: 'Legende', fontSize: 12, fontWeight: 'normal', content: 'Legende ou note de bas de page' },
  { label: 'Citation', fontSize: 16, fontWeight: 'normal', content: '"Une citation inspirante pour votre depliant"' },
  { label: 'Liste a puces', fontSize: 14, fontWeight: 'normal', content: '• Point 1\n• Point 2\n• Point 3' },
]

const SHAPE_PRESETS = [
  // Formes de base
  { icon: Square, type: 'rectangle', label: 'Rectangle', borderRadius: 0, category: 'basic' },
  { icon: Square, type: 'rounded-rect', label: 'Rectangle arrondi', borderRadius: 12, category: 'basic' },
  { icon: Circle, type: 'circle', label: 'Cercle', borderRadius: 9999, category: 'basic' },
  { icon: Circle, type: 'ellipse', label: 'Ellipse', borderRadius: 9999, category: 'basic' },
  { icon: Triangle, type: 'triangle', label: 'Triangle', borderRadius: 0, category: 'basic' },
  { icon: Triangle, type: 'triangle-right', label: 'Triangle droit', borderRadius: 0, category: 'basic' },
  { icon: Triangle, type: 'triangle-down', label: 'Triangle bas', borderRadius: 0, category: 'basic' },
  { icon: Diamond, type: 'diamond', label: 'Losange', borderRadius: 0, category: 'basic' },
  { icon: Pentagon, type: 'pentagon', label: 'Pentagone', borderRadius: 0, category: 'basic' },
  { icon: Hexagon, type: 'hexagon', label: 'Hexagone', borderRadius: 0, category: 'basic' },
  { icon: Octagon, type: 'octagon', label: 'Octogone', borderRadius: 0, category: 'basic' },
  { icon: Star, type: 'star', label: 'Etoile 5', borderRadius: 0, category: 'basic' },
  { icon: Star, type: 'star-4', label: 'Etoile 4', borderRadius: 0, category: 'basic' },
  { icon: Star, type: 'star-6', label: 'Etoile 6', borderRadius: 0, category: 'basic' },
  { icon: Star, type: 'star-8', label: 'Etoile 8', borderRadius: 0, category: 'basic' },
  
  // Fleches et lignes
  { icon: Minus, type: 'line', label: 'Ligne', borderRadius: 0, category: 'arrows' },
  { icon: Minus, type: 'line-dashed', label: 'Ligne pointillee', borderRadius: 0, category: 'arrows' },
  { icon: ArrowRight, type: 'arrow-right', label: 'Fleche droite', borderRadius: 0, category: 'arrows' },
  { icon: ArrowLeft, type: 'arrow-left', label: 'Fleche gauche', borderRadius: 0, category: 'arrows' },
  { icon: ArrowUp, type: 'arrow-up', label: 'Fleche haut', borderRadius: 0, category: 'arrows' },
  { icon: ArrowDown, type: 'arrow-down', label: 'Fleche bas', borderRadius: 0, category: 'arrows' },
  { icon: ArrowRight, type: 'arrow-double', label: 'Double fleche', borderRadius: 0, category: 'arrows' },
  { icon: ArrowRight, type: 'arrow-curved', label: 'Fleche courbee', borderRadius: 0, category: 'arrows' },
  { icon: CornerDownRight, type: 'arrow-corner', label: 'Fleche angle', borderRadius: 0, category: 'arrows' },
  
  // Bulles et callouts
  { icon: MessageSquare, type: 'speech-bubble', label: 'Bulle dialogue', borderRadius: 12, category: 'callouts' },
  { icon: MessageSquare, type: 'speech-bubble-round', label: 'Bulle ronde', borderRadius: 9999, category: 'callouts' },
  { icon: MessageCircle, type: 'thought-bubble', label: 'Bulle pensee', borderRadius: 9999, category: 'callouts' },
  { icon: CornerDownRight, type: 'callout', label: 'Callout', borderRadius: 8, category: 'callouts' },
  { icon: Flag, type: 'flag', label: 'Drapeau', borderRadius: 0, category: 'callouts' },
  { icon: Bookmark, type: 'bookmark', label: 'Signet', borderRadius: 4, category: 'callouts' },
  { icon: Bookmark, type: 'ribbon', label: 'Ruban', borderRadius: 0, category: 'callouts' },
  { icon: Award, type: 'badge', label: 'Badge', borderRadius: 8, category: 'callouts' },
  
  // Formes organiques
  { icon: Heart, type: 'heart', label: 'Coeur', borderRadius: 0, category: 'organic' },
  { icon: Droplet, type: 'droplet', label: 'Goutte', borderRadius: 0, category: 'organic' },
  { icon: Leaf, type: 'leaf', label: 'Feuille', borderRadius: 0, category: 'organic' },
  { icon: Flame, type: 'flame', label: 'Flamme', borderRadius: 0, category: 'organic' },
  { icon: CloudLightning, type: 'cloud', label: 'Nuage', borderRadius: 0, category: 'organic' },
  { icon: Moon, type: 'moon', label: 'Lune', borderRadius: 0, category: 'organic' },
  { icon: Sun, type: 'sun', label: 'Soleil', borderRadius: 0, category: 'organic' },
  { icon: Snowflake, type: 'snowflake', label: 'Flocon', borderRadius: 0, category: 'organic' },
  { icon: Mountain, type: 'mountain', label: 'Montagne', borderRadius: 0, category: 'organic' },
  { icon: Waves, type: 'wave', label: 'Vague', borderRadius: 0, category: 'organic' },
  
  // Formes speciales
  { icon: Smile, type: 'rounded-square', label: 'Carre arrondi', borderRadius: 16, category: 'special' },
  { icon: RectangleHorizontal, type: 'pill', label: 'Pilule', borderRadius: 9999, category: 'special' },
  { icon: Hexagon, type: 'chevron', label: 'Chevron', borderRadius: 0, category: 'special' },
  { icon: Play, type: 'play', label: 'Play', borderRadius: 0, category: 'special' },
  { icon: Pause, type: 'pause', label: 'Pause', borderRadius: 0, category: 'special' },
  { icon: Plus, type: 'cross', label: 'Croix', borderRadius: 0, category: 'special' },
  { icon: Plus, type: 'plus', label: 'Plus', borderRadius: 0, category: 'special' },

  // Polygones avances (10)
  { icon: Hexagon, type: 'heptagon', label: 'Heptagone', borderRadius: 0, category: 'polygons' },
  { icon: Hexagon, type: 'nonagon', label: 'Nonagone', borderRadius: 0, category: 'polygons' },
  { icon: Hexagon, type: 'decagon', label: 'Decagone', borderRadius: 0, category: 'polygons' },
  { icon: Hexagon, type: 'gear', label: 'Engrenage', borderRadius: 0, category: 'polygons' },
  { icon: Star, type: 'infinity', label: 'Infini', borderRadius: 0, category: 'polygons' },
  { icon: Hexagon, type: 'spiral', label: 'Spirale', borderRadius: 0, category: 'polygons' },
  { icon: Plus, type: 'cross-bold', label: 'Croix epaisse', borderRadius: 0, category: 'polygons' },
  { icon: Diamond, type: 'x-mark', label: 'X', borderRadius: 0, category: 'polygons' },
  { icon: Square, type: 'bracket-left', label: 'Crochet gauche', borderRadius: 0, category: 'polygons' },
  { icon: Square, type: 'bracket-right', label: 'Crochet droit', borderRadius: 0, category: 'polygons' },

  // UI / Tech (10)
  { icon: ArrowRight, type: 'cursor', label: 'Curseur souris', borderRadius: 0, category: 'ui-tech' },
  { icon: Hexagon, type: 'wifi-icon', label: 'WiFi', borderRadius: 0, category: 'ui-tech' },
  { icon: Square, type: 'battery', label: 'Batterie', borderRadius: 4, category: 'ui-tech' },
  { icon: Triangle, type: 'signal', label: 'Signal', borderRadius: 0, category: 'ui-tech' },
  { icon: Square, type: 'qr-frame', label: 'Cadre QR', borderRadius: 0, category: 'ui-tech' },
  { icon: Square, type: 'folder', label: 'Dossier', borderRadius: 2, category: 'ui-tech' },
  { icon: Minus, type: 'link-chain', label: 'Lien chaine', borderRadius: 0, category: 'ui-tech' },
  { icon: Diamond, type: 'lock', label: 'Cadenas', borderRadius: 0, category: 'ui-tech' },
  { icon: Circle, type: 'bell', label: 'Cloche', borderRadius: 0, category: 'ui-tech' },
  { icon: Diamond, type: 'code-bracket', label: 'Code', borderRadius: 0, category: 'ui-tech' },

  // Nature (10)
  { icon: Triangle, type: 'tree', label: 'Arbre', borderRadius: 0, category: 'nature' },
  { icon: Star, type: 'flower', label: 'Fleur', borderRadius: 0, category: 'nature' },
  { icon: Triangle, type: 'bird', label: 'Oiseau', borderRadius: 0, category: 'nature' },
  { icon: Diamond, type: 'fish', label: 'Poisson', borderRadius: 0, category: 'nature' },
  { icon: Diamond, type: 'butterfly', label: 'Papillon', borderRadius: 0, category: 'nature' },
  { icon: Circle, type: 'mushroom', label: 'Champignon', borderRadius: 0, category: 'nature' },
  { icon: Triangle, type: 'cactus', label: 'Cactus', borderRadius: 0, category: 'nature' },
  { icon: Triangle, type: 'palm-tree', label: 'Palmier', borderRadius: 0, category: 'nature' },
  { icon: Circle, type: 'shell', label: 'Coquillage', borderRadius: 0, category: 'nature' },
  { icon: Triangle, type: 'feather', label: 'Plume', borderRadius: 0, category: 'nature' },

  // Architecture / Decoration (10)
  { icon: Triangle, type: 'arch', label: 'Arche', borderRadius: 0, category: 'architecture' },
  { icon: Circle, type: 'dome', label: 'Dome', borderRadius: 0, category: 'architecture' },
  { icon: Square, type: 'column', label: 'Colonne', borderRadius: 0, category: 'architecture' },
  { icon: Square, type: 'frame-ornate', label: 'Cadre ornement', borderRadius: 0, category: 'architecture' },
  { icon: Star, type: 'fleur-de-lis', label: 'Fleur de lis', borderRadius: 0, category: 'architecture' },
  { icon: Diamond, type: 'shield-ornate', label: 'Bouclier', borderRadius: 0, category: 'architecture' },
  { icon: Star, type: 'crown', label: 'Couronne', borderRadius: 0, category: 'architecture' },
  { icon: Diamond, type: 'anchor', label: 'Ancre', borderRadius: 0, category: 'architecture' },
  { icon: Circle, type: 'compass', label: 'Compas', borderRadius: 0, category: 'architecture' },
  { icon: Triangle, type: 'lightning-bolt', label: 'Eclair', borderRadius: 0, category: 'architecture' },
]

const CLIP_PATH_PRESETS = [
  // Clip paths geometriques
  { type: 'clip-circle', label: 'Cercle', preview: 'circle(50% at 50% 50%)' },
  { type: 'clip-ellipse', label: 'Ellipse', preview: 'ellipse(50% 40% at 50% 50%)' },
  { type: 'clip-triangle', label: 'Triangle', preview: 'polygon(50% 0%, 0% 100%, 100% 100%)' },
  { type: 'clip-triangle-down', label: 'Triangle bas', preview: 'polygon(0% 0%, 100% 0%, 50% 100%)' },
  { type: 'clip-diamond', label: 'Losange', preview: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' },
  { type: 'clip-pentagon', label: 'Pentagone', preview: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' },
  { type: 'clip-hexagon', label: 'Hexagone', preview: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)' },
  { type: 'clip-octagon', label: 'Octogone', preview: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)' },
  { type: 'clip-star', label: 'Etoile', preview: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' },
  
  // Clip paths creatifs
  { type: 'clip-heart', label: 'Coeur', preview: 'path("M50,30 C20,0 0,35 50,80 C100,35 80,0 50,30")' },
  { type: 'clip-arrow-right', label: 'Fleche droite', preview: 'polygon(0% 20%, 60% 20%, 60% 0%, 100% 50%, 60% 100%, 60% 80%, 0% 80%)' },
  { type: 'clip-arrow-left', label: 'Fleche gauche', preview: 'polygon(40% 0%, 40% 20%, 100% 20%, 100% 80%, 40% 80%, 40% 100%, 0% 50%)' },
  { type: 'clip-chevron-right', label: 'Chevron droite', preview: 'polygon(0% 0%, 75% 0%, 100% 50%, 75% 100%, 0% 100%, 25% 50%)' },
  { type: 'clip-chevron-left', label: 'Chevron gauche', preview: 'polygon(25% 0%, 100% 0%, 75% 50%, 100% 100%, 25% 100%, 0% 50%)' },
  { type: 'clip-parallelogram', label: 'Parallelogramme', preview: 'polygon(20% 0%, 100% 0%, 80% 100%, 0% 100%)' },
  { type: 'clip-trapezoid', label: 'Trapeze', preview: 'polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)' },
  { type: 'clip-rhombus', label: 'Rhombe', preview: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' },
  
  // Clip paths decoratifs
  { type: 'clip-cross', label: 'Croix', preview: 'polygon(35% 0%, 65% 0%, 65% 35%, 100% 35%, 100% 65%, 65% 65%, 65% 100%, 35% 100%, 35% 65%, 0% 65%, 0% 35%, 35% 35%)' },
  { type: 'clip-message', label: 'Message', preview: 'polygon(0% 0%, 100% 0%, 100% 75%, 75% 75%, 75% 100%, 50% 75%, 0% 75%)' },
  { type: 'clip-rabbet', label: 'Encoche', preview: 'polygon(0% 15%, 15% 15%, 15% 0%, 85% 0%, 85% 15%, 100% 15%, 100% 85%, 85% 85%, 85% 100%, 15% 100%, 15% 85%, 0% 85%)' },
  { type: 'clip-bevel', label: 'Biseau', preview: 'polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)' },
  { type: 'clip-notch', label: 'Encoche haut', preview: 'polygon(0% 0%, 40% 0%, 50% 10%, 60% 0%, 100% 0%, 100% 100%, 0% 100%)' },
  { type: 'clip-ticket', label: 'Ticket', preview: 'polygon(0% 10%, 10% 10%, 10% 0%, 90% 0%, 90% 10%, 100% 10%, 100% 90%, 90% 90%, 90% 100%, 10% 100%, 10% 90%, 0% 90%)' },
  
  // Clip paths vagues et courbes  
  { type: 'clip-wave-top', label: 'Vague haut', preview: 'polygon(0% 20%, 10% 10%, 25% 20%, 40% 10%, 55% 20%, 70% 10%, 85% 20%, 100% 10%, 100% 100%, 0% 100%)' },
  { type: 'clip-wave-bottom', label: 'Vague bas', preview: 'polygon(0% 0%, 100% 0%, 100% 80%, 85% 90%, 70% 80%, 55% 90%, 40% 80%, 25% 90%, 10% 80%, 0% 90%)' },
  { type: 'clip-scallop', label: 'Feston', preview: 'polygon(0% 0%, 12.5% 0%, 25% 10%, 37.5% 0%, 50% 10%, 62.5% 0%, 75% 10%, 87.5% 0%, 100% 0%, 100% 100%, 0% 100%)' },
  { type: 'clip-arch', label: 'Arche', preview: 'ellipse(50% 40% at 50% 0%)' },
  { type: 'clip-circle-top', label: 'Demi-cercle haut', preview: 'ellipse(50% 100% at 50% 100%)' },
  { type: 'clip-circle-bottom', label: 'Demi-cercle bas', preview: 'ellipse(50% 100% at 50% 0%)' },
  
  // Frames et bordures
  { type: 'clip-frame', label: 'Cadre', preview: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 85%, 10% 85%, 10% 15%, 90% 15%, 90% 85%, 0% 85%)' },
  { type: 'clip-rounded-frame', label: 'Cadre arrondi', preview: 'inset(10% round 20px)' },
  { type: 'clip-inset', label: 'Inset', preview: 'inset(10%)' },
  { type: 'clip-inset-round', label: 'Inset arrondi', preview: 'inset(5% round 15px)' },

  // Additionnels (20 nouveaux)
  { type: 'clip-scallop-rounded', label: 'Feston arrondi', preview: 'polygon(0% 5%, 3% 0%, 6% 5%, 9% 0%, 12% 5%, 15% 0%, 18% 5%, 21% 0%, 24% 5%, 27% 0%, 30% 5%, 33% 0%, 36% 5%, 39% 0%, 42% 5%, 45% 0%, 48% 5%, 51% 0%, 54% 5%, 57% 0%, 60% 5%, 63% 0%, 66% 5%, 69% 0%, 72% 5%, 75% 0%, 78% 5%, 81% 0%, 84% 5%, 87% 0%, 90% 5%, 93% 0%, 96% 5%, 99% 0%, 100% 5%, 100% 100%, 0% 100%)' },
  { type: 'clip-blob', label: 'Blob', preview: 'ellipse(50% 50% at 50% 50%)' },
  { type: 'clip-rounded-corners', label: 'Coins arrondis custom', preview: 'inset(0 round 30% 70%)' },
  { type: 'clip-angle-top-left', label: 'Angle haut gauche', preview: 'polygon(40% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 40%)' },
  { type: 'clip-angle-top-right', label: 'Angle haut droit', preview: 'polygon(0% 0%, 60% 0%, 100% 40%, 100% 100%, 0% 100%)' },
  { type: 'clip-angle-bottom-left', label: 'Angle bas gauche', preview: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 60%)' },
  { type: 'clip-angle-bottom-right', label: 'Angle bas droit', preview: 'polygon(0% 0%, 100% 0%, 100% 60%, 100% 100%, 40% 100%)' },
  { type: 'clip-zigzag-top', label: 'Zigzag haut', preview: 'polygon(0% 10%, 5% 0%, 10% 10%, 15% 0%, 20% 10%, 25% 0%, 30% 10%, 35% 0%, 40% 10%, 45% 0%, 50% 10%, 55% 0%, 60% 10%, 65% 0%, 70% 10%, 75% 0%, 80% 10%, 85% 0%, 90% 10%, 95% 0%, 100% 10%, 100% 100%, 0% 100%)' },
  { type: 'clip-zigzag-bottom', label: 'Zigzag bas', preview: 'polygon(0% 0%, 100% 0%, 100% 90%, 95% 100%, 90% 90%, 85% 100%, 80% 90%, 75% 100%, 70% 90%, 65% 100%, 60% 90%, 55% 100%, 50% 90%, 45% 100%, 40% 90%, 35% 100%, 30% 90%, 25% 100%, 20% 90%, 15% 100%, 10% 90%, 5% 100%, 0% 90%)' },
  { type: 'clip-rounded-polygon', label: 'Polygone arrondi', preview: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)' },
  { type: 'clip-rounded-diamond', label: 'Losange arrondi', preview: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' },
  { type: 'clip-star-4', label: 'Etoile 4 points', preview: 'polygon(50% 0%, 61% 35%, 100% 50%, 61% 65%, 50% 100%, 39% 65%, 0% 50%, 39% 35%)' },
  { type: 'clip-rounded-star', label: 'Etoile arrondie', preview: 'polygon(50% 10%, 65% 35%, 100% 35%, 75% 57%, 90% 90%, 50% 70%, 10% 90%, 25% 57%, 0% 35%, 35% 35%)' },
  { type: 'clip-rounded-cross', label: 'Croix arrondie', preview: 'polygon(45% 0%, 55% 0%, 55% 45%, 100% 45%, 100% 55%, 55% 55%, 55% 100%, 45% 100%, 45% 55%, 0% 55%, 0% 45%, 45% 45%)' },
  { type: 'clip-donut', label: 'Donut', preview: 'circle(50% at 50% 50%)' },
  { type: 'clip-rounded-chevron-up', label: 'Chevron haut arrondi', preview: 'polygon(25% 100%, 50% 0%, 75% 100%, 75% 100%, 50% 50%, 25% 100%)' },
  { type: 'clip-rounded-chevron-down', label: 'Chevron bas arrondi', preview: 'polygon(0% 0%, 50% 50%, 100% 0%, 100% 0%, 50% 50%, 0% 0%)' },
  { type: 'clip-petal', label: 'Petale', preview: 'ellipse(100% 50% at 50% 50%)' },
]

const ICON_PRESETS = [
  { icon: CheckCircle2, label: 'Valide' },
  { icon: Phone, label: 'Telephone' },
  { icon: Mail, label: 'Email' },
  { icon: MapPin, label: 'Localisation' },
  { icon: Globe, label: 'Web' },
  { icon: Clock, label: 'Horaires' },
  { icon: Calendar, label: 'Date' },
  { icon: Users, label: 'Equipe' },
  { icon: Award, label: 'Recompense' },
  { icon: BookOpen, label: 'Education' },
  { icon: GraduationCap, label: 'Diplome' },
  { icon: Heart, label: 'Favori' },
  { icon: Sparkles, label: 'Special' },
  { icon: Zap, label: 'Energie' },
  { icon: Target, label: 'Objectif' },
  { icon: TrendingUp, label: 'Croissance' },
  { icon: Shield, label: 'Securite' },
  { icon: Lightbulb, label: 'Idee' },
  { icon: MessageCircle, label: 'Message' },
  { icon: Star, label: 'Etoile' },
]

const IMAGE_PLACEHOLDERS = [
  { label: 'Photo portrait', width: 150, height: 200, aspect: 'portrait' },
  { label: 'Photo paysage', width: 200, height: 150, aspect: 'landscape' },
  { label: 'Photo carree', width: 150, height: 150, aspect: 'square' },
  { label: 'Banniere large', width: 280, height: 100, aspect: 'banner' },
  { label: 'Image circulaire', width: 120, height: 120, aspect: 'circle' },
]

const DECORATIVE_ELEMENTS = [
  { type: 'divider-line', label: 'Ligne separatrice', width: 200, height: 4 },
  { type: 'divider-dots', label: 'Points decoratifs', width: 150, height: 20 },
  { type: 'badge', label: 'Badge', width: 100, height: 100 },
  { type: 'ribbon', label: 'Ruban', width: 120, height: 40 },
  { type: 'corner', label: 'Coin decoratif', width: 80, height: 80 },
  { type: 'wave', label: 'Vague', width: 280, height: 50 },
]

export function ElementsSidebar() {
  const { addElement, currentSideIndex, currentPanelIndex, currentTemplate } = useEditorStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('text')
  const [showDrawDialog, setShowDrawDialog] = useState(false)
  const [iconPage, setIconPage] = useState(0)
  const ICONS_PER_PAGE = 30

  const generateId = () => `element-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

  const addTextElement = (preset: typeof TEXT_PRESETS[0]) => {
    const element: BrochureElement = {
      id: generateId(),
      type: 'text',
      x: 20,
      y: 100,
      width: 240,
      height: preset.fontSize === 48 ? 60 : preset.fontSize === 32 ? 45 : 40,
      content: preset.content,
      fontSize: preset.fontSize,
      fontWeight: preset.fontWeight as 'normal' | 'medium' | 'semibold' | 'bold',
      color: currentTemplate?.primaryColor || '#4B0082',
      textAlign: 'left',
    }
    addElement(currentSideIndex, currentPanelIndex, element)
  }

  const addShapeElement = (preset: typeof SHAPE_PRESETS[0]) => {
    const element: BrochureElement = {
      id: generateId(),
      type: 'shape',
      x: 50,
      y: 150,
      width: preset.type === 'line' || preset.type === 'arrow' ? 150 : 100,
      height: preset.type === 'line' || preset.type === 'arrow' ? 4 : 100,
      shapeType: preset.type,
      backgroundColor: currentTemplate?.secondaryColor || '#FFD700',
      borderRadius: preset.borderRadius,
    }
    addElement(currentSideIndex, currentPanelIndex, element)
  }

  const addIconElement = (iconName: IconName) => {
    const element: BrochureElement = {
      id: generateId(),
      type: 'icon',
      x: 50,
      y: 150,
      width: 48,
      height: 48,
      iconName: iconName,
      color: currentTemplate?.primaryColor || '#4B0082',
    }
    addElement(currentSideIndex, currentPanelIndex, element)
  }

  const addImagePlaceholder = (preset: typeof IMAGE_PLACEHOLDERS[0]) => {
    const element: BrochureElement = {
      id: generateId(),
      type: 'image',
      x: 30,
      y: 100,
      width: preset.width,
      height: preset.height,
      src: '',
      placeholder: true,
      aspectRatio: preset.aspect,
      borderRadius: preset.aspect === 'circle' ? 9999 : 8,
    }
    addElement(currentSideIndex, currentPanelIndex, element)
  }

  const addDecorativeElement = (preset: typeof DECORATIVE_ELEMENTS[0]) => {
    const element: BrochureElement = {
      id: generateId(),
      type: 'decorative',
      x: 30,
      y: 150,
      width: preset.width,
      height: preset.height,
      decorativeType: preset.type,
      backgroundColor: currentTemplate?.accentColor || currentTemplate?.secondaryColor || '#FFD700',
      color: currentTemplate?.primaryColor || '#4B0082',
    }
    addElement(currentSideIndex, currentPanelIndex, element)
  }

  const handleShapeCreated = (shapeData: {
    type: 'freehand' | 'shape'
    shapeType?: RecognizedShape
    points: Point[]
    color: string
    strokeWidth: number
  }) => {
    // Calculate bounding box
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    shapeData.points.forEach(p => {
      minX = Math.min(minX, p.x)
      minY = Math.min(minY, p.y)
      maxX = Math.max(maxX, p.x)
      maxY = Math.max(maxY, p.y)
    })

    // Normalize points to start at (0, 0)
    const normalizedPoints = shapeData.points.map(p => ({
      x: p.x - minX,
      y: p.y - minY,
    }))

    const width = maxX - minX
    const height = maxY - minY

    const element: BrochureElement = {
      id: generateId(),
      type: 'freehand',
      x: 50,
      y: 150,
      width: Math.max(width, 50),
      height: Math.max(height, 50),
      freehandType: shapeData.type,
      shapeType: shapeData.shapeType,
      points: normalizedPoints,
      color: shapeData.color,
      strokeWidth: shapeData.strokeWidth,
    } as any

    addElement(currentSideIndex, currentPanelIndex, element)
  }

  const addClipPathElement = (preset: typeof CLIP_PATH_PRESETS[0]) => {
    const element: BrochureElement = {
      id: generateId(),
      type: 'clip-path',
      x: 50,
      y: 150,
      width: 120,
      height: 120,
      clipPathType: preset.type,
      clipPath: preset.preview,
      backgroundColor: currentTemplate?.secondaryColor || '#FFD700',
    } as any
    addElement(currentSideIndex, currentPanelIndex, element)
  }

  const filteredTextPresets = TEXT_PRESETS.filter(p =>
    p.label.toLowerCase().includes(searchQuery.toLowerCase())
  )
  const filteredShapePresets = SHAPE_PRESETS.filter(p =>
    p.label.toLowerCase().includes(searchQuery.toLowerCase())
  )
  const filteredClipPathPresets = CLIP_PATH_PRESETS.filter(p =>
    p.label.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Dynamic icon search using icon-map
  const searchResults = useMemo(() => {
    if (activeTab === 'icons') {
      return searchIcons(searchQuery, 500)
    }
    return []
  }, [searchQuery, activeTab])

  const paginatedIcons = useMemo(() => {
    const start = iconPage * ICONS_PER_PAGE
    const end = start + ICONS_PER_PAGE
    return searchResults.slice(start, end)
  }, [searchResults, iconPage])

  const totalIconPages = Math.ceil(searchResults.length / ICONS_PER_PAGE)

  // Group shapes by category
  const shapeCategories = {
    basic: { label: 'Formes de base', shapes: filteredShapePresets.filter(s => s.category === 'basic') },
    arrows: { label: 'Fleches et lignes', shapes: filteredShapePresets.filter(s => s.category === 'arrows') },
    callouts: { label: 'Bulles et callouts', shapes: filteredShapePresets.filter(s => s.category === 'callouts') },
    organic: { label: 'Formes organiques', shapes: filteredShapePresets.filter(s => s.category === 'organic') },
    special: { label: 'Formes speciales', shapes: filteredShapePresets.filter(s => s.category === 'special') },
    polygons: { label: 'Polygones avances', shapes: filteredShapePresets.filter(s => s.category === 'polygons') },
    'ui-tech': { label: 'UI / Tech', shapes: filteredShapePresets.filter(s => s.category === 'ui-tech') },
    nature: { label: 'Nature', shapes: filteredShapePresets.filter(s => s.category === 'nature') },
    architecture: { label: 'Architecture', shapes: filteredShapePresets.filter(s => s.category === 'architecture') },
  }

  return (
    <div className="w-72 border-r border-border bg-card flex flex-col h-full overflow-hidden scrollbar scrollbar-thin scrollbar-thumb-primary/30 scrollbar-track-transparent">
      <div className="p-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un element..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden min-h-0">
        <TabsList className="grid grid-cols-7 mx-3 mt-3 gap-1">
          <TabsTrigger value="text" className="text-xs px-1" title="Texte">
            <Type className="w-4 h-4" />
          </TabsTrigger>
          <TabsTrigger value="shapes" className="text-xs px-1" title="Formes">
            <Square className="w-4 h-4" />
          </TabsTrigger>
          <TabsTrigger value="clips" className="text-xs px-1" title="Clip Paths">
            <Crop className="w-4 h-4" />
          </TabsTrigger>
          <TabsTrigger value="icons" className="text-xs px-1" title="Icones">
            <Star className="w-4 h-4" />
          </TabsTrigger>
          <TabsTrigger value="images" className="text-xs px-1" title="Images">
            <ImageIcon className="w-4 h-4" />
          </TabsTrigger>
          <TabsTrigger value="decor" className="text-xs px-1" title="Decoration">
            <Sparkles className="w-4 h-4" />
          </TabsTrigger>
          <TabsTrigger value="draw" className="text-xs px-1" title="Dessiner">
            <Pen className="w-4 h-4" />
          </TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1 mt-3">
          <TabsContent value="text" className="mt-0 px-3 pb-4">
            <p className="text-xs text-muted-foreground mb-3">Cliquez pour ajouter au panneau actif</p>
            <div className="space-y-2">
              {filteredTextPresets.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => addTextElement(preset)}
                  className="w-full p-3 text-left rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-colors group"
                >
                  <span 
                    className="block truncate group-hover:text-primary transition-colors"
                    style={{ 
                      fontSize: Math.min(preset.fontSize * 0.5, 18),
                      fontWeight: preset.fontWeight === 'bold' ? 700 : preset.fontWeight === 'semibold' ? 600 : 400
                    }}
                  >
                    {preset.label}
                  </span>
                  <span className="text-xs text-muted-foreground mt-1 block">
                    {preset.fontSize}px - {preset.fontWeight}
                  </span>
                </button>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="shapes" className="mt-0 px-3 pb-4">
            {Object.entries(shapeCategories).map(([key, { label, shapes }]) => (
              shapes.length > 0 && (
                <div key={key} className="mb-4">
                  <p className="text-xs text-muted-foreground mb-2 font-medium">{label}</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {shapes.map((preset, index) => (
                      <button
                        key={index}
                        onClick={() => addShapeElement(preset)}
                        className="flex flex-col items-center justify-center p-2 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-colors group"
                        title={preset.label}
                      >
                        <preset.icon className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                        <span className="text-[10px] text-muted-foreground mt-1 group-hover:text-primary transition-colors truncate w-full text-center">
                          {preset.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )
            ))}
          </TabsContent>

          <TabsContent value="clips" className="mt-0 px-3 pb-4">
            <p className="text-xs text-muted-foreground mb-3">
              Masques de decoupe pour images et formes
            </p>
            <div className="grid grid-cols-3 gap-2">
              {filteredClipPathPresets.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => addClipPathElement(preset)}
                  className="flex flex-col items-center justify-center p-2 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-colors group"
                  title={preset.label}
                >
                  <div 
                    className="w-10 h-10 bg-primary/20 group-hover:bg-primary/40 transition-colors"
                    style={{ clipPath: preset.preview }}
                  />
                  <span className="text-[10px] text-muted-foreground mt-1 group-hover:text-primary transition-colors truncate w-full text-center">
                    {preset.label}
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-4 p-3 bg-muted/50 rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">Astuce</p>
              <p className="text-xs text-foreground">
                Appliquez un clip path a une image pour la decouper selon la forme choisie.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="icons" className="mt-0 px-3 pb-4 flex flex-col">
            <p className="text-xs text-muted-foreground mb-3">
              {searchResults.length === 0 ? 'Aucune icone trouvee' : `${searchResults.length} icone(s) disponible(s)`}
            </p>
            <div className="grid grid-cols-5 gap-1.5 flex-1">
              {paginatedIcons.map((iconName) => {
                const Icon = getIcon(iconName)
                return Icon ? (
                  <button
                    key={iconName}
                    onClick={() => addIconElement(iconName)}
                    className="flex flex-col items-center justify-center p-2 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-colors group"
                    title={iconName}
                  >
                    <Icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </button>
                ) : null
              })}
            </div>

            {totalIconPages > 1 && (
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                <button
                  onClick={() => setIconPage(Math.max(0, iconPage - 1))}
                  disabled={iconPage === 0}
                  className="p-1 rounded hover:bg-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Page précédente"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs text-muted-foreground">
                  {iconPage + 1} / {totalIconPages}
                </span>
                <button
                  onClick={() => setIconPage(Math.min(totalIconPages - 1, iconPage + 1))}
                  disabled={iconPage === totalIconPages - 1}
                  className="p-1 rounded hover:bg-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Page suivante"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="images" className="mt-0 px-3 pb-4">
            <p className="text-xs text-muted-foreground mb-3">Emplacements pour images</p>
            <div className="space-y-2">
              {IMAGE_PLACEHOLDERS.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => addImagePlaceholder(preset)}
                  className="w-full p-3 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-colors group flex items-center gap-3"
                >
                  <div 
                    className="bg-muted rounded flex items-center justify-center flex-shrink-0"
                    style={{ 
                      width: preset.width * 0.25, 
                      height: preset.height * 0.25,
                      borderRadius: preset.aspect === 'circle' ? '50%' : 4
                    }}
                  >
                    <ImageIcon className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="text-left">
                    <span className="text-sm font-medium group-hover:text-primary transition-colors block">
                      {preset.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {preset.width} x {preset.height}px
                    </span>
                  </div>
                </button>
              ))}
            </div>
            
            <div className="mt-4 p-3 bg-muted/50 rounded-lg">
              <p className="text-xs text-muted-foreground mb-2">Astuce</p>
              <p className="text-xs text-foreground">
                Ajoutez un emplacement puis cliquez dessus pour uploader votre propre image.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="decor" className="mt-0 px-3 pb-4">
            <p className="text-xs text-muted-foreground mb-3">Elements decoratifs</p>
            <div className="space-y-2">
              {DECORATIVE_ELEMENTS.map((preset, index) => (
                <button
                  key={index}
                  onClick={() => addDecorativeElement(preset)}
                  className="w-full p-3 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-colors group flex items-center gap-3"
                >
                  <div 
                    className="bg-secondary rounded flex items-center justify-center flex-shrink-0"
                    style={{ width: 40, height: 24 }}
                  >
                    <Sparkles className="w-4 h-4 text-secondary-foreground" />
                  </div>
                  <span className="text-sm font-medium group-hover:text-primary transition-colors">
                    {preset.label}
                  </span>
                </button>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="draw" className="mt-0 px-3 pb-4">
            <p className="text-xs text-muted-foreground mb-3">Outils de dessin</p>
            <div className="space-y-2">
              <button
                onClick={() => setShowDrawDialog(true)}
                className="w-full p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-colors group flex flex-col items-center gap-2"
              >
                <div className="bg-primary/10 rounded-lg p-3 group-hover:bg-primary/20 transition-colors">
                  <Pen className="w-6 h-6 text-primary" />
                </div>
                <span className="text-sm font-medium group-hover:text-primary transition-colors">
                  Outil de dessin
                </span>
                <p className="text-xs text-muted-foreground text-center">
                  Mode libre et semi-libre avec reconnaissance de formes
                </p>
              </button>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>

      <div className="p-3 border-t border-border bg-muted/30">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span>
            Panneau {currentPanelIndex + 1} - {currentSideIndex === 0 ? 'Recto' : 'Verso'}
          </span>
        </div>
      </div>

      {/* Freehand Drawing Dialog */}
      <FreehandDrawDialog
        open={showDrawDialog}
        onOpenChange={setShowDrawDialog}
        onShapeCreated={handleShapeCreated}
      />
    </div>
  )
}
