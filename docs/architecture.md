# Architecture - Creaprint

## Vue d'ensemble

Creaprint est une application web d'édition de brochures (type Canva) construite avec Next.js 16, React 19, et TypeScript. Elle permet de créer des documents multi-pages (recto-verso, pliés, etc.) avec du texte, des images, des formes, des clip paths et des icônes.

## Stack technique

| Technologie | Version | Rôle |
|---|---|---|
| **Framework** | Next.js 16 | SSR, routing App Router |
| **UI** | React 19 | Composants, hooks |
| **Types** | TypeScript 5.7 | Type-safety |
| **Styles** | Tailwind CSS v4 | Utilitaires + custom theme |
| **État** | Zustand 5 | Store centralisé (editor-store.ts) |
| **Formulaires** | React Hook Form 7.54 | Validation formulaires |
| **UI Components** | Radix UI 1.x + shadcn/ui | Accessible components |
| **Icônes** | Lucide React 0.564 | ~1000 icônes SVG |
| **Persévérance** | Drizzle ORM (à venir) | PostgreSQL ORM |
| **PDF Export** | jsPDF 2.5 | Génération PDF client-side |

## Structure des répertoires

```
/var/www/projects/creaprint/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout, ThemeProvider
│   ├── page.tsx                 # Home page, route "/" + editor
│   ├── globals.css              # Tailwind v4 + custom theme + scrollbar plugin
│   └── api/
│       └── projects/            # REST API (future)
│
├── components/                   # React components
│   ├── brochure-editor.tsx      # Main editor layout
│   ├── editor-toolbar.tsx       # Top bar (back, export, undo/redo)
│   ├── editor-canvas.tsx        # Canvas container + zoom
│   ├── canvas-element.tsx       # Individual element renderer
│   ├── elements-sidebar.tsx     # Left sidebar: shapes, icons, clip paths
│   ├── properties-panel.tsx     # Right sidebar: element properties
│   ├── layers-panel.tsx         # Element tree/layers
│   ├── page-navigator.tsx       # Bottom strip for multi-page nav
│   ├── template-gallery.tsx     # Home gallery + search/filters
│   ├── template-card.tsx        # Gallery card
│   ├── export-dialog.tsx        # PDF export
│   ├── image-upload-dialog.tsx  # Image selector
│   ├── freehand-draw-dialog.tsx # Drawing canvas
│   ├── mode-selection-dialog.tsx # Mode (simple/recto-verso/multi-page)
│   ├── slideshow-preview.tsx    # Preview en mode diaporama
│   ├── theme-provider.tsx       # Dark mode
│   └── ui/                       # Shadcn/ui primitives
│       ├── button.tsx, dialog.tsx, input.tsx, etc.
│
├── hooks/                        # Custom React hooks (if any)
│
├── lib/                          # Utilities, constants, store
│   ├── editor-store.ts          # Zustand store (state, actions, history)
│   ├── templates.ts             # Templates data + interfaces (BrochureTemplate, BrochureElement, etc.)
│   ├── shape-recognition.ts     # Freehand shape detection
│   ├── icon-map.ts              # (NEW) Lucide icon mapping
│   ├── utils.ts                 # cn(), other utilities
│   └── (future) db/
│       ├── schema.ts            # Drizzle schema
│       └── index.ts             # PG connection
│
├── public/                       # Static assets (images, icons)
│
├── styles/                       # Legacy CSS (not used, app/globals.css is active)
│
├── db/                           # (NEW) Database
│   ├── schema.ts                # Drizzle tables
│   └── index.ts                 # PostgreSQL client
│
├── docs/                         # (NEW) Project documentation
│   ├── architecture.md          # This file
│   ├── elements.md              # Types d'éléments, shapes, clip paths
│   ├── database.md              # DB schema, env vars, Docker setup
│   └── navigation.md            # URL params, filter persistence
│
├── docker-compose.yml            # (NEW) PostgreSQL service
├── drizzle.config.ts             # (NEW) Drizzle migrations config
├── .env.example                  # (NEW) Environment template
└── package.json, tsconfig.json, etc.
```

## Flux principal

### 1. Page d'accueil → Galerie templates
- Route: `GET /`
- Composant: `TemplateGallery`
- Actions:
  - Recherche de templates (`search` URL param via nuqs)
  - Filtre catégorie (`category` URL param)
  - Sélection template → navigation vers `/editor?templateId={id}`

### 2. Éditeur
- Route: `GET /?templateId={id}`
- Composant: `BrochureEditor` + sidebars
- État: Zustand `editor-store.ts`
- URL params: `templateId`, `side`, `panel`, `element` (synced via `router.push`)

### 3. État global (Zustand)
- `currentTemplate` : le document en cours d'édition
- `currentSideIndex`, `currentPanelIndex` : position dans le document
- `selectedElementId` : élément sélectionné
- `zoom` : zoom du canvas
- `history` : 50 derniers états (undo/redo)
- Actions: `setTemplate()`, `updateElement()`, `undo()`, `redo()`, `saveToHistory()`

### 4. Rendering du canvas
Pour chaque élément du template :
1. Récupérer le type (`text`, `image`, `shape`, `icon`, `decorative`, `clip-path`, `freehand`)
2. Dispatcher vers le composant approprié dans `canvas-element.tsx`
3. Appliquer position, rotation, opacity via inline styles

### 5. Export PDF
- Bouton dans `EditorToolbar` → `ExportDialog`
- Utilise `jsPDF` pour générer PDF client-side
- Export du template actuel + tous les éléments

## Modifications futures

- **Persistance DB** : Drizzle ORM + PostgreSQL
- **API REST** : POST `/api/projects`, PUT `/api/projects/{id}`, GET `/api/projects`
- **Authentification** : (future) sessions utilisateur
- **Collaboration** : (future) partage de templates
