import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export interface GenerationInput {
  productTitle: string
  audience: string
  niche: string
  tone: 'bold' | 'professional' | 'casual' | 'urgency' | 'luxury'
  buyerGoal?: string
}

export interface GenerationOutput {
  titles: string[]
  descriptions: string[]
  ctas: string[]
  upsell: string
  buyerStrategy: string
}

const TONE_GUIDE = {
  bold: 'aggressive, punchy, no fluff. Short power statements.',
  professional: 'credible, polished, trust-driven. Clear ROI language.',
  casual: 'conversational, friendly, relatable. Like a friend recommending something.',
  urgency: 'scarcity-driven, FOMO-inducing, time-sensitive language.',
  luxury: 'premium, exclusive, aspirational. High perceived value.',
}

export async function generateOfferCopy(input: GenerationInput): Promise<GenerationOutput> {
  const toneDescription = TONE_GUIDE[input.tone]

  const prompt = `You are a world-class conversion copywriter specializing in digital products and creator economy offers.

PRODUCT: ${input.productTitle}
TARGET AUDIENCE: ${input.audience}
NICHE: ${input.niche}
TONE: ${input.tone} — ${toneDescription}
${input.buyerGoal ? `BUYER'S MAIN GOAL: ${input.buyerGoal}` : ''}

Generate high-converting copy in this EXACT JSON format (no markdown, just raw JSON):
{
  "titles": [
    "Title option 1 (under 60 chars, benefit-driven)",
    "Title option 2 (under 60 chars, pain-point driven)",
    "Title option 3 (under 60 chars, outcome-focused)",
    "Title option 4 (under 60 chars, curiosity-driven)",
    "Title option 5 (under 60 chars, credibility-driven)"
  ],
  "descriptions": [
    "Description 1 (2-3 sentences, focuses on transformation, uses power words)",
    "Description 2 (2-3 sentences, focuses on specific outcome with social proof hint)",
    "Description 3 (2-3 sentences, focuses on pain elimination and ease)"
  ],
  "ctas": [
    "CTA 1 (action + benefit, 5-8 words)",
    "CTA 2 (urgency-based, 5-8 words)",
    "CTA 3 (low-risk framing, 5-8 words)"
  ],
  "upsell": "One compelling paragraph (3-4 sentences) for an upsell or upgrade offer. Make it feel like a no-brainer add-on.",
  "buyerStrategy": "One tactical paragraph with 2-3 specific strategies a buyer can use to get maximum value from this type of product. Be concrete and actionable."
}

Rules:
- Never use hype without substance
- Every word must earn its place
- Focus on OUTCOMES not features
- Use specific language over vague claims
- Make the buyer feel understood`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.8,
    max_tokens: 1500,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0].message.content
  if (!content) throw new Error('No content from OpenAI')

  const parsed = JSON.parse(content) as GenerationOutput
  return parsed
}
