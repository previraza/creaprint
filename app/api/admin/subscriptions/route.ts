import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { subscriptions, plans, member, organization } from '@/db/schema'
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

    // Get all subscriptions with plan info
    const allSubscriptions = await db.select().from(subscriptions)

    const subscriptionsWithPlans = await Promise.all(
      allSubscriptions.map(async (sub) => {
        const plan = await db.query.plans.findFirst({
          where: eq(plans.id, sub.planId),
        })

        return {
          id: sub.id,
          userId: sub.userId,
          planId: sub.planId,
          planName: plan?.name || 'Unknown',
          status: sub.status,
          monthlyPrice: plan?.monthlyPrice || 0,
          currentPeriodEnd: sub.currentPeriodEnd,
          stripeSubscriptionId: sub.stripeSubscriptionId,
          createdAt: sub.createdAt,
        }
      })
    )

    // Calculate stats
    const activeSubscriptions = subscriptionsWithPlans.filter(
      (sub) => sub.status === 'active'
    )
    const totalMRR = activeSubscriptions.reduce((acc, sub) => acc + sub.monthlyPrice, 0)

    const stats = {
      totalSubscriptions: subscriptionsWithPlans.length,
      activeSubscriptions: activeSubscriptions.length,
      canceledSubscriptions: subscriptionsWithPlans.filter((sub) => sub.status === 'canceled')
        .length,
      totalMRR: Math.round(totalMRR / 100), // Convert cents to euros
      totalARR: Math.round((totalMRR * 12) / 100),
    }

    return NextResponse.json({
      stats,
      subscriptions: subscriptionsWithPlans,
    })
  } catch (error) {
    console.error('Error fetching admin subscriptions:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
