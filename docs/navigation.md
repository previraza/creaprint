# Navigation et Persistance des Filtres - Creaprint

## URL Parameters (via `nuqs`)

`nuqs` (Next.js URL Query State) est utilisé pour synchroniser l'état avec les paramètres URL.

### Page d'accueil (`GET /`)

| Param | Type | Défaut | Description |
|---|---|---|---|
| `search` | string | "" | Recherche templates (titre, description) |
| `category` | string | "all" | Filtre catégorie (all, school, business, event, real-estate, restaurant) |

**Exemple :**
```
/?search=modern&category=business
```

Implémentation: `template-gallery.tsx` utilise `useQueryState('search')` et `useQueryState('category')` de nuqs.

---

### Éditeur (`GET /?templateId={id}`)

| Param | Type | Défaut | Description |
|---|---|---|---|
| `templateId` | string | - | UUID ou ID du template à charger |
| `side` | number | 0 | Index du côté (0 = front, 1 = back, etc.) |
| `panel` | number | 0 | Index du panel dans le côté (0-2 pour trifold) |
| `element` | string | null | ID de l'élément sélectionné |
| `sidebarSearch` | string | "" | (NEW) Recherche dans la sidebar d'éléments |
| `sidebarTab` | string | "text" | (NEW) Onglet actif de la sidebar |

**Exemple :**
```
/?templateId=abc123&side=0&panel=1&element=elem-id&sidebarSearch=circle&sidebarTab=shapes
```

Implémentation:
- `brochure-editor.tsx` : synced via `router.replace()` chaque fois que l'état change
- `elements-sidebar.tsx` : utilise `useQueryState('sidebarSearch')` et `useQueryState('sidebarTab')`

---

## Synchronisation d'état

### 1. Template Gallery (Home)

```typescript
// Avant (problème)
const [searchQuery, setSearchQuery] = useState('')
const [activeCategory, setActiveCategory] = useState('all')

useEffect(() => {
  // Boucle potentielle
  const params = new URLSearchParams()
  if (searchQuery) params.set('search', searchQuery)
  if (activeCategory !== 'all') params.set('category', activeCategory)
  router.push(queryString ? `?${queryString}` : '/')
}, [searchQuery, activeCategory, router])
```

```typescript
// Après (solution)
import { useQueryState } from 'nuqs'

const [searchQuery, setSearchQuery] = useQueryState('search', { defaultValue: '' })
const [activeCategory, setActiveCategory] = useQueryState('category', { defaultValue: 'all' })

// Plus de useEffect nécessaire — les URL params se synced automatiquement
```

---

### 2. Éditeur (Brochure Editor)

```typescript
// Avant
useEffect(() => {
  const params = new URLSearchParams()
  params.set('templateId', currentTemplate?.id)
  params.set('side', currentSideIndex)
  params.set('panel', currentPanelIndex)
  if (selectedElementId) params.set('element', selectedElementId)
  router.push(`?${params.toString()}`, { shallow: true })  // ❌ shallow invalide en App Router
}, [currentSideIndex, currentPanelIndex, selectedElementId, currentTemplate?.id, router])
```

```typescript
// Après
useEffect(() => {
  const params = new URLSearchParams()
  params.set('templateId', currentTemplate?.id)
  params.set('side', currentSideIndex)
  params.set('panel', currentPanelIndex)
  if (selectedElementId) params.set('element', selectedElementId)
  router.replace(`?${params.toString()}`)  // ✅ sans shallow
}, [currentSideIndex, currentPanelIndex, selectedElementId, currentTemplate?.id, router])
```

---

### 3. Sidebar Elements

```typescript
// Avant
const [searchQuery, setSearchQuery] = useState('')
const [activeTab, setActiveTab] = useState('text')

// ❌ Perdus à chaque navigation
```

```typescript
// Après
import { useQueryState } from 'nuqs'

const [searchQuery, setSearchQuery] = useQueryState('sidebarSearch', { defaultValue: '' })
const [activeTab, setActiveTab] = useQueryState('sidebarTab', { defaultValue: 'text' })

// ✅ Persistés dans l'URL
```

---

## Avantages de `nuqs`

1. **Automatique** : Pas besoin de `useEffect` manuel
2. **Type-safe** : Support TypeScript
3. **Caching** : État mis en cache côté client
4. **Shallow routing** : Pas de re-mount du component, juste mis à jour les états
5. **Query string cleanup** : Supprime automatiquement les params vides

---

## Flux de navigation

```
Homepage (/search=word&category=business)
  ↓
  User selects template
  ↓
Editor (?templateId=abc&side=0&panel=0)
  ↓
  User searches shapes in sidebar
  ↓
URL becomes: ?templateId=abc&side=0&panel=0&sidebarSearch=circle&sidebarTab=shapes
  ↓
  (no page reload, just component state update)
  ↓
  User clicks back to gallery
  ↓
URL becomes: /?search=&category=all (restaure filters gallery)
  ↓
  User re-enters editor
  ↓
URL: ?templateId=abc&side=0&panel=0&sidebarSearch=circle&sidebarTab=shapes (restauré!)
```

---

## Dépannage

### Filtres réinitialisés à chaque navigation
→ Vérifier que `useQueryState` est utilisé au lieu de `useState`

### URL trop longue
→ Ne persister que les paramètres "importants" (templateId, search). Les propriétés du document (positions éléments, etc.) restent dans Zustand

### Historique browser non fonctionnel
→ Vérifier que `router.replace()` est utilisé pour les updates d'état, et `router.push()` pour les vraies navigations
