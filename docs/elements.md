# Types d'éléments - Creaprint

## Interface BrochureElement

```typescript
type BrochureElement =
  | TextElement
  | ImageElement
  | ShapeElement
  | IconElement
  | DecorativeElement
  | ClipPathElement    // NEW
  | FreehandElement    // NEW
```

Chaque élément a:
- `id: string` (UUID)
- `type: string` (l'union ci-dessus)
- `x, y: number` (pixels sur le panel)
- `width, height: number` (pixels)
- `rotation: number` (0-360°)
- `opacity: number` (0-100)
- `zIndex: number` (layering)

---

## 1. TextElement

```typescript
{
  type: 'text',
  content: string,
  fontSize: number,           // px, 8-120
  fontFamily: string,         // 'Arial', 'Georgia', 'Courier', etc.
  fontWeight: 'normal' | 'bold' | '600' | '700',
  color: string,              // hex #RRGGBB
  textAlign: 'left' | 'center' | 'right',
  textStyle?: string,         // ref to textStylePresets (heading-1, body, etc.)
  ...
}
```

**Rendu canvas :** `<textarea>` en édition (double-click), sinon `<div>` avec le contenu.

---

## 2. ImageElement

```typescript
{
  type: 'image',
  imageUrl?: string,          // URL de l'image (ou src)
  src?: string,               // alternative à imageUrl
  placeholder?: string,       // ref: portrait, paysage, carree, banniere, circulaire
  aspectRatio?: number,       // width/height ratio
  borderRadius?: number,      // 0-50px
  ...
}
```

**Rendu canvas :** `<img>` avec `object-cover` si imageUrl; sinon placeholder div.

---

## 3. ShapeElement

```typescript
{
  type: 'shape',
  shapeType: string,          // 'rectangle', 'circle', 'triangle', 'star', etc.
  backgroundColor: string,    // hex color
  backgroundImage?: string,   // optional image fill
  borderRadius?: number,      // arrondi des coins
  ...
}
```

**Rendu canvas :** SVG (tous les shapes) ou div CSS (rectangle/rounded-rect).

**Shapes actuels :** 49 (15 basic + 9 arrows + 8 callouts + 10 organic + 7 special)

**Shapes à ajouter :** 40 (10 polygones + 10 UI/Tech + 10 nature + 10 architecture)

---

## 4. IconElement

```typescript
{
  type: 'icon',
  iconName: string,           // ex: 'CheckCircle2', 'Phone', 'Mail'
  color?: string,             // hex color
  size?: number,              // width/height
  ...
}
```

**Rendu canvas :** Composant Lucide React dynamique via `lib/icon-map.ts`.

**Icônes disponibles :** Toutes les ~1000 icônes Lucide React.

---

## 5. DecorativeElement

```typescript
{
  type: 'decorative',
  decorativeType: string,     // 'divider-line', 'divider-dots', 'badge', 'ribbon', 'corner', 'wave'
  color?: string,
  ...
}
```

**Rendu canvas :** Switch sur `decorativeType` → SVG ou divs CSS.

---

## 6. ClipPathElement (NEW)

```typescript
{
  type: 'clip-path',
  clipPathType: string,       // 'clip-circle', 'clip-star', etc.
  clipPath: string,           // raw CSS clip-path value (polygon(...), circle(...), etc.)
  backgroundColor?: string,   // couleur si pas d'image
  imageUrl?: string,          // NOUVEAU: image à clipper
  ...
}
```

**Rendu canvas :**
- Si `imageUrl` → `<img>` avec `clipPath` appliqué (image découpée)
- Sinon → `<div>` colorée avec `clipPath` CSS

**Clip paths actuels :** 43 (geometric, creative, decorative, waves, frames)

**Clip paths à ajouter :** 20 supplémentaires

---

## 7. FreehandElement (NEW)

```typescript
{
  type: 'freehand',
  freehandType: 'freehand' | 'shape',
  points: Array<{x, y}>,      // path coordinates
  strokeWidth: number,        // pixel width
  color: string,              // hex
  ...
}
```

**Rendu canvas :**
- `freehandType === 'freehand'` → `<polyline>` SVG
- `freehandType === 'shape'` → rectangle, circle, triangle, line, trapezoid, pentagon

---

## Catégories de Shapes

### 1. Basic (15)
rectangle, rounded-rect, circle, ellipse, triangle, triangle-right, triangle-down, diamond, pentagon, hexagon, octagon, star, star-4, star-6, star-8

### 2. Arrows (9)
line, line-dashed, arrow-right, arrow-left, arrow-up, arrow-down, arrow-double, arrow-curved, arrow-corner

### 3. Callouts (8)
speech-bubble, speech-bubble-round, thought-bubble, callout, flag, bookmark, ribbon, badge

### 4. Organic (10)
heart, droplet, leaf, flame, cloud, moon, sun, snowflake, mountain, wave

### 5. Special (7)
rounded-square, pill, chevron, play, pause, cross, plus

### 6. Polygons (NEW) (10)
heptagon, nonagon, decagon, gear, infinity, spiral, cross-bold, x-mark, bracket-left, bracket-right

### 7. UI / Tech (NEW) (10)
cursor, wifi-icon, battery, signal, qr-frame, folder, link-chain, lock, bell, code-bracket

### 8. Nature (NEW) (10)
tree, flower, bird, fish, butterfly, mushroom, cactus, palm-tree, shell, feather

### 9. Architecture (NEW) (10)
arch, dome, column, frame-ornate, fleur-de-lis, shield-ornate, crown, anchor, compass, lightning-bolt

---

## Catégories de Clip Paths

### 1. Geometric (9)
clip-circle, clip-ellipse, clip-triangle, clip-triangle-down, clip-diamond, clip-pentagon, clip-hexagon, clip-octagon, clip-star

### 2. Creative (9)
clip-heart, clip-arrow-right, clip-arrow-left, clip-chevron-right, clip-chevron-left, clip-parallelogram, clip-trapezoid, clip-rhombus

### 3. Decorative (6)
clip-cross, clip-message, clip-rabbet, clip-bevel, clip-notch, clip-ticket

### 4. Waves & Curves (6)
clip-wave-top, clip-wave-bottom, clip-scallop, clip-arch, clip-circle-top, clip-circle-bottom

### 5. Frames (4)
clip-frame, clip-rounded-frame, clip-inset, clip-inset-round

### 6. Additional (NEW) (20)
À définir lors de l'implémentation (inspiration: scallop-rounded, blob, etc.)

---

## Image Placeholders

- **portrait** : 150×200px
- **landscape** : 200×150px
- **square** : 150×150px
- **banner** : 280×100px
- **circle** : 120×120px (borderRadius: 9999)

---

## Text Style Presets

Prédéfinis disponibles dans les éléments texte:
- **heading-1** : 32px bold
- **heading-2** : 24px bold
- **heading-3** : 18px 600
- **body** : 12px normal
- **caption** : 10px normal
- **accent-primary** : 14px bold violet
- **accent-secondary** : 14px bold amber
- **quote** : 16px 300 italic
