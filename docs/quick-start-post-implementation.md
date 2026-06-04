# Quick Start - Post-Implémentation Phase 2 & 3

## 🚀 Démarrage rapide

### 1. Configuration Environment
```bash
# Copier le template
cp .env.example .env.local

# Remplir les variables critiques:
# - DATABASE_* (PostgreSQL)
# - BETTER_AUTH_SECRET (générer avec: openssl rand -hex 32)
# - STRIPE_* (si paiements activés)
```

### 2. Installer dépendances (si nouveau)
```bash
pnpm install
```

### 3. Migrations DB
```bash
# Créer/mettre à jour tables
pnpm drizzle-kit push

# Seeder les templates
pnpm tsx scripts/seed.ts

# Vérifier la DB
pnpm db studio  # Ouvre une interface Drizzle web
```

### 4. Premier user admin
```bash
# Créer un compte normalement via /auth/register

# Récupérer UUID depuis la DB:
pnpm db studio  # Regarder table 'user'
# OU directement:
SELECT id, email FROM "user" LIMIT 1;

# Assigner comme admin system:
pnpm app:make:admin <uuid-ou-email>

# Vérifier dans DB:
SELECT * FROM organization WHERE slug = 'system';
SELECT u.email, om.role FROM organization_member om 
JOIN "user" u ON om.user_id = u.id 
WHERE om.organization_id = (SELECT id FROM organization WHERE slug = 'system');
```

### 5. Développement
```bash
# Dev server
pnpm dev

# Accès:
# - Galerie: http://localhost:3000
# - Éditeur: Clic template → login → éditer
# - Paramètres: http://localhost:3000/settings
# - Admin: http://localhost:3000/admin (admin only)

# Preview emails
pnpm email:dev  # http://localhost:3001
```

---

## 🔧 Checklist Stripe (Optionnel)

Si vous voulez tester les paiements:

1. **Créer compte Stripe** - https://dashboard.stripe.com
2. **Récupérer clés**:
   - Clé secrète: Settings → API Keys → Secret Key
   - Clé publique: Settings → API Keys → Publishable Key
   - Webhook secret: Developers → Webhooks (créer endpoint)
3. **Créer 2 price objects**:
   - Product: "Creaprint Plans"
     - Price 1: €9.99/mois (Pro)
     - Price 2: €29.99/mois (Team)
4. **Remplir variables `.env.local`**:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_PRICE_ID_PRO=price_...
   STRIPE_PRICE_ID_TEAM=price_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```
5. **Tester webhook**:
   - Utiliser Stripe CLI: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
   - Passer commande test sur `/settings/billing`

---

## 📁 Structure des nouveaux fichiers

```
app/
├── @modal/
│   ├── default.tsx
│   └── (.)auth/login/page.tsx         ← Modal interceptée
├── admin/
│   ├── layout.tsx                     ← Protection admin
│   ├── page.tsx                       ← Dashboard
│   ├── users/page.tsx                 ← Gestion users
│   └── subscriptions/page.tsx         ← Gestion abos
├── api/
│   ├── projects/
│   │   ├── route.ts                   ← GET/POST projects
│   │   └── [id]/route.ts              ← GET/PUT/DELETE
│   ├── templates/route.ts             ← GET templates
│   ├── stripe/
│   │   ├── checkout/route.ts          ← Checkout session
│   │   └── portal/route.ts            ← Customer portal
│   └── webhooks/
│       └── stripe/route.ts            ← Webhook handler
├── org/
│   ├── new/page.tsx                   ← Créer organisation
│   └── [id]/page.tsx                  ← Détail org
├── projects/page.tsx                  ← Mes projets
└── docs/page.tsx                      ← Documentation

src/
└── components/
    ├── navbar.tsx                     ← Navbar complète
    └── ...

middleware.ts                          ← Protection routes
```

---

## 🧪 Tests manuels

### User non connecté
```
1. http://localhost:3000 → voir galerie ✓
2. Clic template → modal login ✓
3. S'inscrire → création account ✓
```

### User connecté
```
1. Navbar affiche profil ✓
2. Mes projets → dashboard vide ✓
3. Créer depuis template → éditeur ✓
4. Sauvegarder → DB sauvegarde ✓
5. Paramètres → voir profil ✓
6. Facturation → voir plans ✓
7. Organisations → créer org ✓
```

### Admin
```
1. http://localhost:3000/admin → 404 (non-admin) ✓
2. Assigner user admin → app:make:admin ✓
3. /admin → accès dashboard ✓
4. Users → voir liste ✓
5. Subscriptions → voir stats ✓
```

---

## 🐛 Debug

### Erreurs Drizzle
```bash
# "No schema files found"
pnpm drizzle-kit push  # Chemin auto-détecté depuis drizzle.config.ts

# "Database not configured"
# Vérifier: DATABASE_* variables dans .env.local
```

### Erreurs Auth
```bash
# "Session undefined"
# Vérifier: BETTER_AUTH_SECRET + BETTER_AUTH_URL dans .env.local

# Middleware bloque routes
# Vérifier: middleware.ts matcher config
```

### Erreurs API
```bash
# 401 Unauthorized
# Headers manquent: x-user-id
# À ajouter côté client lors appels API

# 404 Not Found
# Vérifier: route.ts est dans bon dossier
```

---

## 📊 Monitoring

### Logs importants
```bash
pnpm dev  # Voir les logs dans terminal

# Erreurs Stripe
curl -H "Authorization: Bearer sk_test_..." \
  https://api.stripe.com/v1/events
```

### DB introspection
```bash
# Via Drizzle Studio
pnpm db studio

# Ou psql direct
psql -h localhost -U creaprint -d creaprint
SELECT * FROM projects LIMIT 5;
```

---

## 🎓 Pour aller plus loin

1. **Auto-save** - Faire sauvegarder projet auto chaque 30s
2. **Versioning** - Garder historique versions dans DB
3. **Real-time** - WebSocket pour invitations/collaborations
4. **Analytics** - Tracking actions utilisateurs
5. **Export** - Générer PDF/PNG côté serveur avec headless browser

---

Prêt pour le développement! 🚀
