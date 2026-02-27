import { NextRequest, NextResponse } from 'next/server'
import { generateOfferCopy, GenerationInput } from '@/app/lib/openai'
import { getServiceClient } from '@/app/lib/supabase'
import { PLAN_LIMITS } from '@/app/lib/whop'

export async function POST(req: NextRequest) {
  try {
    // Get Whop user from header (set by Whop iframe)
    const whopUserId = req.headers.get('x-whop-user-id')
    if (!whopUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Parse and validate input
    const body = await req.json()
    const { productTitle, audience, niche, tone, buyerGoal } = body as GenerationInput

    if (!productTitle?.trim() || !audience?.trim() || !niche?.trim() || !tone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (productTitle.length > 200 || audience.length > 200 || niche.length > 100) {
      return NextResponse.json({ error: 'Input too long' }, { status: 400 })
    }

    const supabase = getServiceClient()

    // Get or create user
    let { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('whop_user_id', whopUserId)
      .single()

    if (userError && userError.code === 'PGRST116') {
      // User doesn't exist, create them
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({ whop_user_id: whopUserId, plan: 'free', credits_used: 0, credits_limit: 5 })
        .select()
        .single()

      if (createError) throw createError
      user = newUser
    } else if (userError) {
      throw userError
    }

    // Check credit limits
    const limit = PLAN_LIMITS[user.plan as keyof typeof PLAN_LIMITS] ?? 5
    if (user.credits_used >= limit) {
      return NextResponse.json(
        {
          error: 'Credit limit reached',
          plan: user.plan,
          limit,
          used: user.credits_used,
          upgradeRequired: true,
        },
        { status: 429 }
      )
    }

    // Generate copy
    const output = await generateOfferCopy({ productTitle, audience, niche, tone, buyerGoal })

    // Save generation + increment credits atomically
    const [, { error: genError }] = await Promise.all([
      supabase
        .from('users')
        .update({ credits_used: user.credits_used + 1 })
        .eq('id', user.id),
      supabase.from('generations').insert({
        user_id: user.id,
        input: { productTitle, audience, niche, tone, buyerGoal },
        output,
      }),
    ])

    if (genError) console.error('Failed to save generation:', genError)

    return NextResponse.json({
      output,
      credits: {
        used: user.credits_used + 1,
        limit,
        plan: user.plan,
      },
    })
  } catch (error: any) {
    console.error('Generate error:', error)
    return NextResponse.json({ error: 'Generation failed. Try again.' }, { status: 500 })
  }
}
