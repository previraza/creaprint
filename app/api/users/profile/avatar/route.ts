import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { put } from '@vercel/blob'
import { db } from '@/db'
import { userProfile } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers })

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'File must be an image' }, { status: 400 })
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size too large (max 5MB)' }, { status: 400 })
    }

    // Upload to Vercel Blob
    const filename = `${session.user.id}-${Date.now()}-${file.name}`
    const blob = await put(filename, file, { access: 'public' })

    // Update user profile with new avatar URL
    const existingProfile = await db.query.userProfile.findFirst({
      where: eq(userProfile.userId, session.user.id),
    })

    if (existingProfile) {
      await db.update(userProfile)
        .set({ avatar: blob.url })
        .where(eq(userProfile.userId, session.user.id))
    } else {
      await db.insert(userProfile).values({
        userId: session.user.id,
        avatar: blob.url,
      })
    }

    return NextResponse.json({
      success: true,
      url: blob.url,
    })
  } catch (error) {
    console.error('Error uploading avatar:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
