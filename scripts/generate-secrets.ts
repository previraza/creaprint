import { randomBytes } from "crypto";

/**
 * Script pour générer des secrets et clés pour le fichier .env
 * Usage: pnpm tsx scripts/generate-secrets.ts
 */

function generateSecret(length: number = 32): string {
  return randomBytes(length).toString("hex");
}

console.log("=== Secrets Generator ===\n");

console.log("BETTER_AUTH_SECRET:");
console.log(`BETTER_AUTH_SECRET=${generateSecret(32)}\n`);

console.log("Copiez cette clé dans votre .env.local");
console.log(
  "Important: Gardez cette clé secrète et ne la commitez jamais sur Git!"
);
