# Database Seeding Guide

Ce guide explique comment remplir la base de données avec les templates pré-faits.

## Prérequis

Avant de exécuter le script de seed, assurez-vous que :

1. **PostgreSQL est en cours d'exécution**
   ```bash
   docker compose up -d  # ou votre commande pour démarrer PostgreSQL
   ```

2. **Les variables d'environnement sont configurées** dans `.env.local` :
   ```env
   DATABASE_HOST=localhost
   DATABASE_PORT=5432
   DATABASE_USER=creaprint
   DATABASE_PASSWORD=...
   DATABASE_NAME=creaprint
   ```

3. **Les tables de base de données ont été créées** (via migrations Drizzle):
   ```bash
   pnpm drizzle-kit push
   ```

## Exécuter le Seeding des Templates

Pour remplir la table `templates` avec tous les templates pré-faits de la galerie :

```bash
pnpm tsx scripts/seed.ts
```

### Résultat attendu

```
🌱 Starting template seeding...
📋 Found 15 templates to seed
✅ Seeded Admission Scolaire Moderne
✅ Seeded Brochure Immobilière Élégante
...
✨ Seeding complete! 15 templates have been added to the database.
```

## Architecture

### Avant Seeding

- Les templates sont définis de manière statique dans `lib/templates.ts`
- `TemplateGallery` importe directement cet array

### Après Seeding

- Les templates sont stockés dans la table `templates` de PostgreSQL
- `TemplateGallery` récupère les données via l'API `/api/templates`
- Les templates statiques sont conservés comme **fallback** en cas d'erreur DB

## Avantages du Seeding

✅ **Données persistantes** — Les templates ne sont pas perdus au redémarrage
✅ **Scalabilité** — Facile d'ajouter/modifier des templates via l'admin
✅ **Consistance** — Une seule source de vérité pour les templates
✅ **Performance** — Possibilité de cacher les résultats avec Redis

## Migration Progressive

Les templates statiques et les templates DB **coexistent** :

1. Si la DB contient des templates → utilisés prioritairement
2. Si la DB est vide ou inaccessible → les templates statiques sont utilisés
3. Cela permet une migration sans interruption de service

## Exemple : Ajouter un Nouveau Template à la Main

```bash
# 1. Ajouter le template à lib/templates.ts
# 2. Exécuter le seed
pnpm tsx scripts/seed.ts

# 3. Le nouveau template apparaît immédiatement dans la galerie
```

## Dépannage

### ❌ "Database not configured"

```
❌ Database not configured. Please set DATABASE_* environment variables.
```

**Solution :** Vérifiez que `.env.local` contient les bonnes variables

### ❌ "Failed to seed"

Vérifiez que :
- PostgreSQL est en cours d'exécution
- Les tables existent (`pnpm drizzle-kit push`)
- Les droits utilisateur sont corrects
- Pas de contrainte unique violée sur `templates.id`

### ❌ Templates vides après seed

Vérifiez que la table `templates` contient des données :

```bash
# Inspecter la base de données
pnpm drizzle-kit studio
```

## Notes

- Le script vérifie les doublons et les saute automatiquement
- Les migrations Drizzle créent les tables, le script ne peuple que les données
- Pour réinitialiser : supprimer les lignes de la table `templates` et réexécuter le script
