/**
 * Script pour assigner un utilisateur à l'organization 'system' avec un rôle
 *
 * Usage: pnpm app:make:admin <user-uuid|user-email> [role]
 *
 * Rôles disponibles: admin, member, owner (par défaut: admin)
 *
 * Exemples:
 *   pnpm app:make:admin 550e8400-e29b-41d4-a716-446655440000
 *   pnpm app:make:admin admin@creaprint.app admin
 *   pnpm app:make:admin user@creaprint.app member
 *   pnpm app:make:admin owner@creaprint.app owner
 */

import "dotenv/config";
import { db } from "@/src/db";
import { user, organization, member } from "@/src/db/schema";
import { eq, sql, or } from "drizzle-orm";
import { v4 as uuidV4 } from "uuid";

async function makeAdmin() {
  const identifier = process.argv[2];
  const role = process.argv[3] || "admin";

  // Validate role
  const validRoles = ["admin", "member", "owner"];
  if (!validRoles.includes(role)) {
    console.error(`❌ Rôle invalide: ${role}`);
    console.error(`Rôles valides: ${validRoles.join(", ")}`);
    process.exit(1);
  }

  if (!identifier) {
    console.error("❌ UUID ou email requis");
    console.error("Usage: pnpm app:make:admin <user-uuid|user-email> [role]");
    console.error("Rôles disponibles: admin, member, owner (par défaut: admin)");
    console.error("Exemples:");
    console.error("  pnpm app:make:admin 550e8400-e29b-41d4-a716-446655440000");
    console.error("  pnpm app:make:admin admin@creaprint.app admin");
    console.error("  pnpm app:make:admin user@creaprint.app member");
    process.exit(1);
  }

  try {
    // Déterminer si c'est un UUID ou un email
    const isEmail = identifier.includes("@");

    // Trouver l'utilisateur
    const targetUser = await db
      .select()
      .from(user)
      .where(
        isEmail
          ? eq(user.email, identifier)
          : eq(user.id, identifier)
      )
      .then((result) => result[0]);

    if (!targetUser) {
      console.error(
        `❌ Utilisateur avec ${isEmail ? "email" : "UUID"} ${identifier} non trouvé`
      );
      process.exit(1);
    }

    console.log(`👤 Utilisateur trouvé: ${targetUser.email} (${targetUser.id})`);

    // Créer ou récupérer l'organization "system"
    let systemOrg = await db
      .select()
      .from(organization)
      .where(eq(organization.slug, "system"))
      .then((result) => result[0]);

    if (!systemOrg) {
      console.log("📋 Création de l'organization 'system'...");
      const orgId = uuidV4();
      await db.insert(organization).values({
        id: orgId,
        name: "System Administration",
        slug: "system",
        createdAt: new Date(),
      });
      systemOrg = {
        id: orgId,
        name: "System Administration",
        slug: "system",
        logo: null,
        metadata: null,
        createdAt: new Date(),
      };
    }

    // Vérifier si l'utilisateur est déjà membre
    const existingMember = await db
      .select()
      .from(member)
      .where(
        sql`${member.organizationId} = ${systemOrg.id} AND ${member.userId} = ${targetUser.id}`
      )
      .then((result) => result[0]);

    if (existingMember) {
      console.log(
        `ℹ️  Déjà membre de 'system' avec le rôle: ${existingMember.role}`
      );

      // Mettre à jour le rôle si différent
      if (existingMember.role !== role) {
        await db
          .update(member)
          .set({ role: role })
          .where(eq(member.id, existingMember.id));
        console.log(`✅ Rôle mis à jour à '${role}'`);
      } else {
        console.log(`ℹ️  Rôle déjà défini à '${role}'`);
      }
    } else {
      // Ajouter l'utilisateur à l'organization
      console.log(
        `📝 Ajout à l'organization 'system' avec le rôle '${role}'...`
      );
      await db.insert(member).values({
        id: uuidV4(),
        organizationId: systemOrg.id,
        userId: targetUser.id,
        role: role,
        createdAt: new Date(),
      });
      console.log(
        `✅ ${targetUser.email} est maintenant ${role} de l'organization 'system'`
      );
    }
  } catch (error) {
    console.error("❌ Erreur:", error);
    process.exit(1);
  }
}

makeAdmin().then(() => {
  console.log("\n✨ Opération complète!");
  process.exit(0);
});
