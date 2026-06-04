# Configuration des Emails

## Vue d'ensemble

Creaprint utilise **Resend** pour l'envoi d'emails. Resend est un service d'email moderne conçu pour les développeurs.

## Installation

La librairie est déjà installée:
```bash
pnpm add resend
```

## Configuration

### 1. Créer un compte Resend

1. Aller sur [https://resend.com](https://resend.com)
2. Créer un compte gratuit
3. Vérifier votre domaine (gratuit avec Resend)
4. Copier votre API Key

### 2. Variables d'environnement

Ajouter à votre `.env.local`:

```env
# Email Configuration (Resend)
RESEND_API_KEY=re_your_api_key_here
EMAIL_FROM=noreply@votredomaine.com
```

### 3. Tester la configuration

#### Option 1: Endpoint de test

```bash
curl -X POST http://localhost:3000/api/email/test \
  -H "Content-Type: application/json" \
  -d '{
    "email": "votre-email@example.com",
    "type": "welcome"
  }'
```

Ou utilisez le script:
```bash
pnpm email:test
```

Types disponibles:
- `welcome` - Email de bienvenue
- `verify` - Vérification d'email
- `reset` - Réinitialisation de mot de passe
- `invite` - Invitation à une organisation

#### Option 2: Via Next.js

```typescript
import { sendEmail, emailTemplates } from '@/lib/email';

await sendEmail({
  to: 'user@example.com',
  subject: 'Test',
  html: emailTemplates.welcome('John')
});
```

## Événements d'email automatiques

### Vérification d'email
- **Quand**: Lors de l'inscription avec email/password
- **Template**: `verifyEmail`
- **Configuration**: `emailAndPassword.sendVerificationEmail`

### Réinitialisation de mot de passe
- **Quand**: Lorsque l'utilisateur demande un reset
- **Template**: `resetPassword`
- **Configuration**: `emailAndPassword.sendResetPassword`

### Invitation à une organisation
- **Quand**: Lors de l'invitation à une organisation
- **Template**: `inviteOrganization`
- **Configuration**: `organization.sendInvitationEmail`

## Personnalisation des templates

Les templates sont dans `lib/email.ts`:

```typescript
export const emailTemplates = {
  verifyEmail: (url: string) => `...`,
  resetPassword: (url: string) => `...`,
  welcome: (name: string) => `...`,
  inviteOrganization: (url, orgName, inviterName) => `...`,
};
```

Modifiez le HTML pour correspondre à votre marque.

## Domaines personnalisés

### Avec Resend

1. Ajouter votre domaine dans le dashboard Resend
2. Ajouter les DNS records (DKIM, SPF, DMARC)
3. Attendre la vérification (24-48h)
4. Utiliser: `EMAIL_FROM=noreply@votredomaine.com`

### Configuration

```env
EMAIL_FROM=support@creaprint.com
```

## Limites et quotas

**Plan gratuit Resend:**
- 100 emails/jour
- Taux de 1 email/sec
- Support de base

**Plans payants:**
- À partir de 20€/mois
- Volumes plus importants

Voir [Pricing Resend](https://resend.com/pricing)

## Dépannage

### "RESEND_API_KEY not set"
- Vérifier que `RESEND_API_KEY` est dans `.env.local`
- Redémarrer le serveur Next.js

### Emails non reçus
- Vérifier le spam
- Vérifier les logs Resend dashboard
- Vérifier les DNS records si domaine personnalisé
- Vérifier que `EMAIL_FROM` est correct

### Erreur "Email provider not configured"
- L'email sera skippé en développement si pas de clé API
- Vérifier la console pour les avertissements

## Webhooks Resend (optionnel)

Pour recevoir les événements (bounces, spam reports):

1. Ajouter un endpoint webhook:
```typescript
// app/api/webhooks/resend/route.ts
export async function POST(request: Request) {
  const event = await request.json();
  
  switch (event.type) {
    case 'email.bounced':
      // Gérer bounce
      break;
    case 'email.complained':
      // Gérer spam report
      break;
  }
  
  return new Response('OK');
}
```

2. Configurer dans Resend dashboard

## En production

- Utiliser un domaine personnalisé
- Configurer SPF, DKIM, DMARC
- Monitorer les taux de bounce
- Implémenter des webhooks pour les rebonds
- Tester avant le lancement
