/**
 * Seed script to populate templates table with existing templates
 *
 * Usage: pnpm tsx scripts/seed.ts
 *
 * Make sure DATABASE_* environment variables are set before running
 */

// Load environment variables from .env FIRST, before any imports
import * as dotenv from 'dotenv'
import * as path from 'path'
dotenv.config({ path: path.resolve(process.cwd(), '.env') })

// NOW import db (which checks env vars)
import { db } from '@/db'
import { templates as templatesTable } from '@/db/schema'
import { templates as staticTemplates } from '@/lib/templates'
import { eq } from 'drizzle-orm'

async function seed() {
  if (!db) {
    console.error('❌ Database not configured. Please ensure:')
    console.error('   1. .env file exists in the root directory')
    console.error('   2. DATABASE_HOST, DATABASE_PORT, DATABASE_USER, DATABASE_PASSWORD, DATABASE_NAME are set')
    console.error('   3. PostgreSQL is running on the specified host:port')
    process.exit(1)
  }

  console.log('🌱 Starting template seeding...')
  console.log(`📋 Found ${staticTemplates.length} templates to seed`)

  try {
    for (const template of staticTemplates) {
      // Check if template already exists
      const existing = await db
        .select()
        .from(templatesTable)
        .where(eq(templatesTable.id, template.id))
        .limit(1)

      if (existing.length > 0) {
        console.log(`⏭️  Skipping ${template.name} (already exists)`)
        continue
      }

      // Insert template
      await db.insert(templatesTable).values({
        id: template.id,
        name: template.name,
        description: template.description,
        category: template.category,
        thumbnail: template.thumbnail,
        format: template.format,
        templateData: template,
        primaryColor: template.primaryColor,
        secondaryColor: template.secondaryColor,
        accentColor: template.accentColor,
        featured: false,
        active: true,
      })

      console.log(`✅ Seeded ${template.name}`)
    }

    console.log(`\n✨ Seeding complete! ${staticTemplates.length} templates have been added to the database.`)
    process.exit(0)
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    process.exit(1)
  }
}

seed()
