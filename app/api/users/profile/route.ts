import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { userProfile, user } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers })

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const profile = await db.query.userProfile.findFirst({
      where: eq(userProfile.userId, session.user.id),
    })

    return NextResponse.json({
      profile: profile || null,
      user: session.user,
    })
  } catch (error) {
    console.error('Error fetching profile:', error)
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
    const { name, bio, website, username, avatar, socialLinks } = body

    // Validate name (from user table)
    if (name && typeof name !== 'string') {
      return NextResponse.json({ error: 'Invalid name' }, { status: 400 })
    }

    // Validate username uniqueness (if provided)
    if (username) {
      const existingProfile = await db.query.userProfile.findFirst({
        where: eq(userProfile.username, username),
      })

      if (existingProfile && existingProfile.userId !== session.user.id) {
        return NextResponse.json({ error: 'Username already taken' }, { status: 409 })
      }
    }

    // Validate website URL format
    if (website) {
      try {
        new URL(website)
      } catch {
        return NextResponse.json({ error: 'Invalid website URL' }, { status: 400 })
      }
    }

    // Update user name if provided
    if (name) {
      await db.update(user)
        .set({ name })
        .where(eq(user.id, session.user.id))
    }

    // Upsert user profile
    const existingProfile = await db.query.userProfile.findFirst({
      where: eq(userProfile.userId, session.user.id),
    })

    const profileData = {
      bio: bio || null,
      website: website || null,
      username: username || null,
      avatar: avatar || null,
      metadata: socialLinks ? { socialLinks } : null,
    }

    if (existingProfile) {
      await db.update(userProfile)
        .set(profileData)
        .where(eq(userProfile.userId, session.user.id))
    } else {
      await db.insert(userProfile).values({
        userId: session.user.id,
        ...profileData,
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
    })
  } catch (error) {
    console.error('Error updating profile:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
