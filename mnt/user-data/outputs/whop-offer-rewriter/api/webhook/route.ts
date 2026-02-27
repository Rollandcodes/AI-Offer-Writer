import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { getServiceClient } from '@/app/lib/supabase'
import { PLAN_LIMITS } from '@/app/lib/whop'

function verifyWebhookSignature(payload: string, signature: string, secret: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex')
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
}

const WHOP_PLAN_MAP: Record<string, keyof typeof PLAN_LIMITS> = {
  // Map your Whop plan IDs to internal plan names
  // plan_creator_id: 'creator',
  // plan_agency_id: 'agency',
}

export async function POST(req: NextRequest) {
  const payload = await req.text()
  const signature = req.headers.get('x-whop-signature') ?? ''

  if (!verifyWebhookSignature(payload, signature, process.env.WHOP_WEBHOOK_SECRET!)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const event = JSON.parse(payload)
  const supabase = getServiceClient()

  try {
    switch (event.action) {
      case 'membership.went_valid': {
        const { user_id, plan_id } = event.data
        const plan = WHOP_PLAN_MAP[plan_id] ?? 'creator'
        const limit = PLAN_LIMITS[plan]

        await supabase
          .from('users')
          .upsert(
            {
              whop_user_id: user_id,
              plan,
              credits_limit: limit,
              credits_used: 0,
            },
            { onConflict: 'whop_user_id' }
          )
        break
      }

      case 'membership.went_invalid': {
        const { user_id } = event.data
        await supabase
          .from('users')
          .update({ plan: 'free', credits_limit: PLAN_LIMITS.free })
          .eq('whop_user_id', user_id)
        break
      }
    }
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
