# Base de données - Creaprint

## Stack

- **ORM** : Drizzle ORM
- **Driver** : `postgres` (Node.js driver)
- **Database** : PostgreSQL 14+
- **Deployment** : Docker Compose (développement)

---

## Installation

### 1. Installer dépendances

```bash
pnpm add drizzle-orm postgres
pnpm add -D drizzle-kit
```

### 2. Configuration Docker

Fichier: `docker-compose.yml`

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    container_name: creaprint-db
    environment:
      POSTGRES_USER: ${DATABASE_USER}
      POSTGRES_PASSWORD: ${DATABASE_PASSWORD}
      POSTGRES_DB: ${DATABASE_NAME}
    ports:
      - "${DATABASE_PORT}:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DATABASE_USER}"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

### 3. Variables d'environnement

Fichier: `.env.local` (ne pas committer)

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=creaprint
DATABASE_PASSWORD=your_secure_password_here
DATABASE_NAME=creaprint
```

Fichier: `.env.example` (template, à committer)

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=creaprint
DATABASE_PASSWORD=<your password>
DATABASE_NAME=creaprint
```

---

## Schéma

### Table `projects`

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  template_data JSONB NOT NULL,          -- BrochureTemplate sérialisé
  thumbnail_url TEXT,
  format TEXT,                           -- ex: 'trifold-a4'
  category TEXT,                         -- ex: 'business'
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);
```

### Drizzle Schema (`db/schema.ts`)

```typescript
import { pgTable, uuid, text, jsonb, timestamp } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'
import type { BrochureTemplate } from '@/lib/templates'

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  templateData: jsonb('template_data').$type<BrochureTemplate>().notNull(),
  thumbnailUrl: text('thumbnail_url'),
  format: text('format'),              // 'trifold-a4', etc.
  category: text('category'),          // 'business', etc.
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})
```

---

## Connexion à la DB (`db/index.ts`)

```typescript
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

const connectionString = `postgresql://${process.env.DATABASE_USER}:${process.env.DATABASE_PASSWORD}@${process.env.DATABASE_HOST}:${process.env.DATABASE_PORT}/${process.env.DATABASE_NAME}`

const client = postgres(connectionString)
export const db = drizzle(client, { schema })
```

---

## Configuration Drizzle (`drizzle.config.ts`)

```typescript
import type { Config } from 'drizzle-kit'

export default {
  schema: './db/schema.ts',
  out: './drizzle',
  driver: 'pg',
  dbCredentials: {
    connectionString: `postgresql://${process.env.DATABASE_USER}:${process.env.DATABASE_PASSWORD}@${process.env.DATABASE_HOST}:${process.env.DATABASE_PORT}/${process.env.DATABASE_NAME}`,
  },
} satisfies Config
```

---

## Opérations DB

### API Endpoints

#### `GET /api/projects`

Liste tous les projets.

```bash
curl http://localhost:3000/api/projects
```

**Response:**
```json
[
  {
    "id": "uuid-1",
    "name": "My Brochure",
    "format": "trifold-a4",
    "category": "business",
    "createdAt": "2024-04-08T10:00:00Z",
    "updatedAt": "2024-04-08T12:00:00Z"
  }
]
```

#### `POST /api/projects`

Crée un nouveau projet.

```bash
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Brochure",
    "templateData": { /* BrochureTemplate object */ },
    "format": "trifold-a4"
  }'
```

#### `GET /api/projects/[id]`

Récupère un projet.

```bash
curl http://localhost:3000/api/projects/uuid-1
```

#### `PUT /api/projects/[id]`

Mets à jour un projet.

```bash
curl -X PUT http://localhost:3000/api/projects/uuid-1 \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Name"}'
```

#### `DELETE /api/projects/[id]`

Supprime un projet.

```bash
curl -X DELETE http://localhost:3000/api/projects/uuid-1
```

---

## Intégration dans le Store

Ajouter dans `lib/editor-store.ts`:

```typescript
export interface EditorState {
  // ... existing state
  projectId: string | null
  isSaving: boolean
  error: string | null

  // Actions
  saveProject: (name: string) => Promise<void>
  loadProject: (id: string) => Promise<void>
  deleteProject: (id: string) => Promise<void>
  listProjects: () => Promise<void>
}
```

### Exemple d'usage

```typescript
// Sauvegarder
const { projectId, saveProject, currentTemplate } = useEditorStore()
await saveProject('My Template')

// Charger
await loadProject('uuid-123')

// Liste de projets
const projects = await listProjects()
```

---

## Workflow local (développement)

### 1. Démarrer PostgreSQL

```bash
docker compose up -d
```

Vérifie que le conteneur est running:
```bash
docker ps | grep creaprint-db
```

### 2. Créer les tables

```bash
pnpm drizzle-kit push:pg
```

### 3. Démarrer l'app

```bash
pnpm dev
```

### 4. Vérifier la DB (optionnel)

```bash
# Ouvrir psql
docker exec -it creaprint-db psql -U creaprint -d creaprint

# Voir les tables
\dt

# Voir les données
SELECT * FROM projects;
```

### 5. Arrêter PostgreSQL

```bash
docker compose down
```

---

## Dépannage

### Erreur: "connection refused"
→ Docker n'est pas running. Lancer `docker compose up -d`

### Erreur: "database does not exist"
→ Lancer `pnpm drizzle-kit push:pg` pour créer les tables

### Impossible de se connecter à psql
→ Vérifier les credentials dans `.env.local`

### Accumuler les migrations
→ Ne pas supprimer le dossier `drizzle/` ; laisser Drizzle gérer les migrations
