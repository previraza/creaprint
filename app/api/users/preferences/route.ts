import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { userPreferences } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers })

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const preferences = await db.query.userPreferences.findFirst({
      where: eq(userPreferences.userId, session.user.id),
    })

    return NextResponse.json({
      preferences: preferences || null,
    })
  } catch (error) {
    console.error('Error fetching preferences:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers })

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { theme, language, reduceMotion, highContrast } = body

    // Validate theme
    if (theme && !['light', 'dark', 'system'].includes(theme)) {
      return NextResponse.json({ error: 'Invalid theme' }, { status: 400 })
    }

    // Validate language
    if (language && !['en', 'fr'].includes(language)) {
      return NextResponse.json({ error: 'Invalid language' }, { status: 400 })
    }

    // Upsert user preferences
    const existingPreferences = await db.query.userPreferences.findFirst({
      where: eq(userPreferences.userId, session.user.id),
    })

    const preferencesData = {
      theme: theme !== undefined ? theme : existingPreferences?.theme || 'system',
      language: language !== undefined ? language : existingPreferences?.language || 'fr',
      reduceMotion: reduceMotion !== undefined ? reduceMotion : existingPreferences?.reduceMotion || false,
      highContrast: highContrast !== undefined ? highContrast : existingPreferences?.highContrast || false,
    }

    if (existingPreferences) {
      await db.update(userPreferences)
        .set(preferencesData)
        .where(eq(userPreferences.userId, session.user.id))
    } else {
      await db.insert(userPreferences).values({
        userId: session.user.id,
        ...preferencesData,
      })
    }

    return NextResponse.json({
      success: true,
      preferences: preferencesData,
    })
  } catch (error) {
    console.error('Error updating preferences:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
