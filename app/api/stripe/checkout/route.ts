import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
} as any)

const plans = {
  pro: {
    name: 'Pro',
    price: 999, // $9.99 in cents
    stripePriceId: process.env.STRIPE_PRICE_ID_PRO,
  },
  team: {
    name: 'Team',
    price: 2999, // $29.99 in cents
    stripePriceId: process.env.STRIPE_PRICE_ID_TEAM,
  },
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { planId } = body

    const plan = plans[planId as keyof typeof plans]
    if (!plan || !plan.stripePriceId) {
      return NextResponse.json(
        { error: 'Plan not found' },
        { status: 400 }
      )
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: plan.stripePriceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/settings/billing?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/settings/billing`,
      billing_address_collection: 'required',
      customer_email: request.headers.get('x-user-email') || undefined,
    })

    return NextResponse.json({ url: session.url })
  } catch (error: any) {
    console.error('Stripe checkout error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
