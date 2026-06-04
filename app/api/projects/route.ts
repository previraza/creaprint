import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/src/db'
import { projects } from '@/src/db/schema'
import { eq } from 'drizzle-orm'

export async function GET(request: NextRequest) {
  try {
    // Get user ID from session/auth header
    // Note: In production, extract from proper session
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Fetch user's projects
    const userProjects = await db
      .select()
      .from(projects)
      .where(eq(projects.userId, userId))

    return NextResponse.json({ projects: userProjects })
  } catch (error: any) {
    console.error('Error fetching projects:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id')
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { name, templateData, format, category, visibility } = body

    if (!name || !templateData) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create new project
    const newProject = await db.insert(projects).values({
      name,
      templateData,
      format: format || 'trifold-a4',
      category: category || 'custom',
      visibility: visibility || 'private',
      userId,
    }).returning()

    return NextResponse.json(newProject[0], { status: 201 })
  } catch (error: any) {
    console.error('Error creating project:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
