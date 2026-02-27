# OfferAI — Whop Offer Rewriter & Checkout Copy Booster

> AI-powered copy rewriter for Whop sellers. Turn weak product pages into conversion machines in 30 seconds.

## What It Does

**For Sellers:** Input product title + audience + niche + tone → get 5 titles, 3 descriptions, 3 CTAs, 1 upsell paragraph  
**For Buyers:** Get a tactical "Buyer Win Strategy" to maximize value from any product  

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 14 (App Router) |
| AI | OpenAI GPT-4o |
| Database | Supabase (PostgreSQL + RLS) |
| Auth/Payments | Whop SDK |
| Deployment | Vercel |

---

## Quick Start (< 30 minutes)

### 1. Clone & Install
```bash
git clone <your-repo>
cd whop-offer-rewriter
npm install
```

### 2. Set Up Supabase
1. Go to [supabase.com](https://supabase.com) → New project
2. Run `supabase/schema.sql` in the SQL Editor
3. Copy your URL + anon key + service role key

### 3. Set Up Whop App
1. Go to [whop.com/developer](https://whop.com/developer)
2. Create a new app
3. Set iframe URL to your Vercel deployment
4. Create 2 products: Creator ($9/mo) and Agency ($29/mo)
5. Note your App ID and API key

### 4. Set Up Webhooks in Whop
- Endpoint: `https://your-domain.vercel.app/api/webhook`
- Events: `membership.went_valid`, `membership.went_invalid`

### 5. Update Plan Mapping
In `app/lib/whop.ts`, update `WHOP_PLAN_MAP` with your actual Whop plan IDs:
```typescript
const WHOP_PLAN_MAP: Record<string, keyof typeof PLAN_LIMITS> = {
  'plan_yourCreatorPlanId': 'creator',
  'plan_yourAgencyPlanId': 'agency',
}
```

### 6. Configure Environment
```bash
cp .env.example .env.local
# Fill in all values
```

### 7. Deploy to Vercel
```bash
npx vercel --prod
# Add all env vars in Vercel dashboard
```

---

## Pricing Structure

| Plan | Price | Credits/mo |
|------|-------|-----------|
| Free | $0 | 5 total |
| Creator | $9/mo | 100 |
| Agency | $29/mo | 500 |

**Founding deal:** First 20 users → $5/mo locked forever

---

## Project Structure

```
/app
  /components    → UI components
  /hooks         → useGenerate.ts
  /lib           → supabase.ts, whop.ts, openai.ts
  page.tsx       → Main app UI
  layout.tsx

/api
  /generate      → POST /api/generate (main AI endpoint)
  /webhook       → POST /api/webhook (Whop events)

/supabase
  schema.sql     → DB setup

landing.html     → Standalone landing page (deploy anywhere)
```

---

## 72-Hour Launch Playbook

### Day 1 — Ship
- [ ] Deploy to Vercel
- [ ] Run Supabase schema  
- [ ] List on Whop at $5 founding price
- [ ] Generate 3 before/after examples for your niche
- [ ] Post on X, LinkedIn, Whop Community

### Day 1-2 — DM Outreach
Send this DM to 50 Whop sellers:

> Hey [Name] 👋 Saw your Whop page for [Product]. I built an AI tool that rewrites product titles and descriptions for higher conversion. Want me to send a free before/after rewrite? Takes 30 seconds and you keep it regardless. If you like it, I have a $5/month tool that does this on demand 🙌

### Day 2-3 — Convert
- Follow up with free rewrites within 1 hour
- Pitch the tool after they see the before/after
- Collect testimonials from first 3 users
- Post social proof content

### Day 3 — Scale
- Close founding deal after 20 users
- Raise to $9/mo for new users
- Double down on outreach channels that converted

---

## API Reference

### POST /api/generate
**Headers:** `x-whop-user-id: string`

**Body:**
```json
{
  "productTitle": "My Dropshipping Course",
  "audience": "Beginners aged 18-30",
  "niche": "E-commerce",
  "tone": "bold",
  "buyerGoal": "Replace 9-5 income"
}
```

**Response:**
```json
{
  "output": {
    "titles": ["...", "...", "...", "...", "..."],
    "descriptions": ["...", "...", "..."],
    "ctas": ["...", "...", "..."],
    "upsell": "...",
    "buyerStrategy": "..."
  },
  "credits": { "used": 1, "limit": 5, "plan": "free" }
}
```

---

## Security

- OpenAI key never exposed to frontend
- All generation happens server-side
- Whop webhook verified via HMAC-SHA256
- Supabase RLS on all tables
- Input validation on all API routes
- Credit limits enforced server-side (cannot be bypassed)

---

## Improvements Roadmap

1. **Generation history** — Let users revisit past outputs
2. **A/B tracking** — Let sellers report which title performed best
3. **Bulk mode** — Agency tier: upload CSV of products, batch generate
4. **Chrome extension** — Rewrite directly on Whop product page
5. **Whop page scanner** — Auto-detect current page copy and suggest improvements
6. **Analytics dashboard** — Track which tone/style performs best per niche
