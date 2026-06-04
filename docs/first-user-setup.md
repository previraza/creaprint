# Configuration du Premier Utilisateur Admin

## Vue d'ensemble

Creaprint utilise un système d'organisations avec:
- **Organization "system"**: Réservée aux administrateurs du système
- **Organization personnelles**: Créées par les utilisateurs
- **Rôles**: admin, member, owner

## Processus

### Étape 1: Créer un compte normalement

1. Accédez à `http://localhost:3000/auth/register`
2. Créez un compte avec:
   - **Nom**: Votre nom complet
   - **Email**: Votre email
   - **Mot de passe**: Au moins 8 caractères

### Étape 2: Récupérer l'UUID de l'utilisateur

Depuis la base de données:
```sql
SELECT id, email FROM "user" WHERE email = 'votre-email@example.com';
```

Exemple de résultat:
```
id                                   | email
550e8400-e29b-41d4-a716-446655440000 | admin@creaprint.app
```

### Étape 3: Assigner comme admin "system"

```bash
pnpm app:make:admin 550e8400-e29b-41d4-a716-446655440000
```

### Résultat

```
👤 Utilisateur trouvé: admin@creaprint.app
📋 Création de l'organization 'system'...
📝 Ajout à l'organization 'system' comme admin...
✅ admin@creaprint.app est maintenant admin de l'organization 'system'

✨ Opération complète!
```

## Vérification

### Via l'interface

1. Allez à `/settings/organization`
2. Vous devez voir "System Administration" dans votre liste d'organisations
3. Vous pouvez inviter d'autres administrateurs

### Via la base de données

```sql
-- Vérifier l'organisation system
SELECT * FROM organization WHERE slug = 'system';

-- Vérifier les membres
SELECT u.email, om.role 
FROM organization_member om
JOIN "user" u ON om.user_id = u.id
WHERE om.organization_id = (SELECT id FROM organization WHERE slug = 'system');
```

## Ajouter d'autres administrateurs

### Option 1: Via le script

```bash
pnpm tsx scripts/init-admin.ts autre-admin@example.com
```

### Option 2: Via l'interface

1. Allez à `/settings/organization` → "System Administration"
2. Cliquez sur "Gérer"
3. Invitez le nouvel administrateur
4. Une fois invité, lancez le script pour mettre à jour le rôle à admin

## Notes importantes

- ⚠️ L'organization "system" ne doit contenir QUE des administrateurs
- ⚠️ Ne pas supprimer l'organization "system"
- ⚠️ Les utilisateurs réguliers ne doivent pas accéder à "system"
- ✅ Les administrateurs peuvent créer des organisations supplémentaires

## Troubleshooting

### "Utilisateur non trouvé"

```
❌ Utilisateur avec email user@example.com non trouvé
```

**Solution**: Assurez-vous que l'email correspond exactement au compte créé.

### Script échoue avec erreur de base de données

```
❌ Erreur: Database not configured
```

**Solution**: Vérifiez que:
- Les variables `DATABASE_*` sont définies dans `.env`
- La base de données PostgreSQL est accessible
- La migration Drizzle a été exécutée: `pnpm drizzle-kit push`

## Architecture des organisations

```
Organization "system" (admin)
├── User 1 (admin)
├── User 2 (admin)
└── User 3 (admin)

Organization "Mon Agence" (owner: User 1)
├── User 1 (owner)
├── User 4 (member)
└── User 5 (member)

Organization "Startup XYZ" (owner: User 2)
├── User 2 (owner)
└── User 6 (member)
```
