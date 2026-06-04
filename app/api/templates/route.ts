import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/src/db'
import { templates } from '@/src/db/schema'
import { eq, and } from 'drizzle-orm'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const category = searchParams.get('category')

    // If specific template ID is requested
    if (id) {
      const template = await db
        .select()
        .from(templates)
        .where(and(eq(templates.id, id), eq(templates.active, true)))
        .then((result) => result[0])

      if (!template) {
        return NextResponse.json({ error: 'Template not found' }, { status: 404 })
      }

      return NextResponse.json({ templates: [template] })
    }

    // Otherwise return filtered list
    let allTemplates
    if (category && category !== 'all') {
      allTemplates = await db
        .select()
        .from(templates)
        .where(and(eq(templates.active, true), eq(templates.category, category)))
    } else {
      allTemplates = await db.select().from(templates).where(eq(templates.active, true))
    }

    return NextResponse.json({ templates: allTemplates })
  } catch (error: any) {
    console.error('Error fetching templates:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
