import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { user, subscriptions, plans, member, organization } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers })

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is admin (member of 'system' organization)
    const adminMember = await db.query.member.findFirst({
      where: eq(member.userId, session.user.id),
    })

    const adminOrg = await db.query.organization.findFirst({
      where: eq(organization.slug, 'system'),
    })

    if (!adminMember || adminMember.organizationId !== adminOrg?.id) {
      return NextResponse.json({ error: 'Forbidden: Not an admin' }, { status: 403 })
    }

    // Get all users with their subscription info
    const allUsers = await db.select().from(user)

    const usersWithSubscriptions = await Promise.all(
      allUsers.map(async (u) => {
        const subscription = await db.query.subscriptions.findFirst({
          where: eq(subscriptions.userId, u.id),
        })

        const plan = subscription
          ? await db.query.plans.findFirst({
              where: eq(plans.id, subscription.planId),
            })
          : null

        return {
          id: u.id,
          name: u.name,
          email: u.email,
          plan: plan?.name || 'free',
          status: subscription?.status || 'active',
          subscriptionId: subscription?.id || null,
          createdAt: u.createdAt,
        }
      })
    )

    return NextResponse.json({
      users: usersWithSubscriptions,
      total: usersWithSubscriptions.length,
    })
  } catch (error) {
    console.error('Error fetching admin users:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
