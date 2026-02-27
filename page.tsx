'use client'

import { useState } from 'react'
import { useGenerate } from '@/app/hooks/useGenerate'
import { GenerationInput } from '@/app/lib/openai'

const TONES = [
  { value: 'bold', label: '⚡ Bold', desc: 'Punchy & aggressive' },
  { value: 'professional', label: '💼 Pro', desc: 'Credible & polished' },
  { value: 'casual', label: '😎 Casual', desc: 'Friendly & relatable' },
  { value: 'urgency', label: '🔥 Urgency', desc: 'FOMO-driven' },
  { value: 'luxury', label: '💎 Luxury', desc: 'Premium & exclusive' },
]

export default function AppPage() {
  const { generate, output, credits, loading, error, upgradeRequired } = useGenerate()
  const [activeTab, setActiveTab] = useState<'titles' | 'descriptions' | 'ctas' | 'upsell' | 'buyer'>('titles')
  const [copied, setCopied] = useState<string | null>(null)
  const [form, setForm] = useState<GenerationInput>({
    productTitle: '',
    audience: '',
    niche: '',
    tone: 'bold',
    buyerGoal: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    generate(form)
  }

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  const creditPct = credits ? (credits.used / credits.limit) * 100 : 0

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', color: '#f0ede8', fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,500;0,9..40,700;0,9..40,900&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::placeholder { color: #444; }
        input, textarea, select { background: transparent; border: none; outline: none; color: #f0ede8; font-family: inherit; }
        button { cursor: pointer; font-family: inherit; }
        .card { background: #111118; border: 1px solid #1e1e2e; border-radius: 16px; }
        .glow { box-shadow: 0 0 60px rgba(99, 102, 241, 0.08); }
        .input-wrap { background: #0e0e18; border: 1px solid #222235; border-radius: 12px; padding: 14px 16px; transition: border-color 0.2s; }
        .input-wrap:focus-within { border-color: #6366f1; }
        .input-wrap label { display: block; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #6366f1; margin-bottom: 6px; }
        .input-wrap input, .input-wrap textarea { width: 100%; font-size: 15px; line-height: 1.5; resize: none; }
        .btn-primary { background: linear-gradient(135deg, #6366f1, #818cf8); color: white; border: none; border-radius: 12px; padding: 16px 32px; font-size: 16px; font-weight: 700; letter-spacing: 0.02em; transition: opacity 0.2s, transform 0.15s; width: 100%; }
        .btn-primary:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
        .tone-btn { border: 1px solid #1e1e2e; border-radius: 10px; padding: 10px 14px; font-size: 13px; font-weight: 500; color: #888; background: #0e0e18; transition: all 0.2s; text-align: left; }
        .tone-btn.active { border-color: #6366f1; color: #a5b4fc; background: #12122a; }
        .tone-btn:hover:not(.active) { border-color: #333; color: #ccc; }
        .tab { padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; color: #666; background: transparent; border: none; transition: all 0.2s; }
        .tab.active { background: #1a1a2e; color: #a5b4fc; }
        .copy-btn { padding: 6px 12px; border-radius: 7px; font-size: 12px; font-weight: 600; background: #1a1a2e; color: #6366f1; border: 1px solid #2a2a4a; transition: all 0.2s; }
        .copy-btn:hover { background: #222240; }
        .result-item { padding: 16px; background: #0d0d1a; border: 1px solid #1a1a2e; border-radius: 12px; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 10px; }
        .result-item:last-child { margin-bottom: 0; }
        .chip { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
        .chip-free { background: #1a1a1a; color: #888; border: 1px solid #2a2a2a; }
        .chip-used { background: #1a1218; color: #f472b6; border: 1px solid #3a1a2a; }
        .upgrade-banner { background: linear-gradient(135deg, #1a0a2e, #0a1a2e); border: 1px solid #4f46e5; border-radius: 14px; padding: 20px; text-align: center; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        .loading-text { animation: pulse 1.5s ease-in-out infinite; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .slide-up { animation: slideUp 0.4s ease-out forwards; }
      `}</style>

      {/* Header */}
      <header style={{ borderBottom: '1px solid #1a1a2a', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '20px', fontWeight: 800, letterSpacing: '-0.02em' }}>
            OfferAI <span style={{ color: '#6366f1' }}>↗</span>
          </div>
          <div style={{ fontSize: '12px', color: '#555', marginTop: 2 }}>Whop Offer Rewriter + Checkout Booster</div>
        </div>
        {credits && (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: '#555', marginBottom: 4 }}>
              {credits.used}/{credits.limit} generations
            </div>
            <div style={{ width: 120, height: 4, background: '#1a1a2a', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ width: `${Math.min(creditPct, 100)}%`, height: '100%', background: creditPct > 80 ? '#f472b6' : '#6366f1', borderRadius: 4, transition: 'width 0.5s' }} />
            </div>
            <div style={{ fontSize: '11px', color: '#444', marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {credits.plan} plan
            </div>
          </div>
        )}
      </header>

      <main style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px', display: 'grid', gridTemplateColumns: output ? '1fr 1fr' : '1fr', gap: 24 }}>

        {/* Form Panel */}
        <div>
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '28px', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 8 }}>
              Turn weak offers<br />into <span style={{ color: '#6366f1' }}>conversion machines</span>
            </h1>
            <p style={{ color: '#666', fontSize: '14px', lineHeight: 1.6 }}>
              AI-generated titles, descriptions, CTAs & buyer strategy in seconds.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="input-wrap">
              <label>Product Title</label>
              <input
                type="text"
                placeholder="e.g. My Dropshipping Course"
                value={form.productTitle}
                onChange={e => setForm(f => ({ ...f, productTitle: e.target.value }))}
                maxLength={200}
                required
              />
            </div>

            <div className="input-wrap">
              <label>Target Audience</label>
              <input
                type="text"
                placeholder="e.g. Beginners aged 18-30 who want passive income"
                value={form.audience}
                onChange={e => setForm(f => ({ ...f, audience: e.target.value }))}
                maxLength={200}
                required
              />
            </div>

            <div className="input-wrap">
              <label>Niche</label>
              <input
                type="text"
                placeholder="e.g. E-commerce, Fitness, Trading, SaaS"
                value={form.niche}
                onChange={e => setForm(f => ({ ...f, niche: e.target.value }))}
                maxLength={100}
                required
              />
            </div>

            <div className="input-wrap">
              <label>Buyer's Main Goal (optional)</label>
              <input
                type="text"
                placeholder="e.g. Replace 9-5 income within 6 months"
                value={form.buyerGoal}
                onChange={e => setForm(f => ({ ...f, buyerGoal: e.target.value }))}
                maxLength={200}
              />
            </div>

            {/* Tone selector */}
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6366f1', marginBottom: 8 }}>Tone</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                {TONES.map(t => (
                  <button
                    key={t.value}
                    type="button"
                    className={`tone-btn ${form.tone === t.value ? 'active' : ''}`}
                    onClick={() => setForm(f => ({ ...f, tone: t.value as any }))}
                  >
                    <div>{t.label}</div>
                    <div style={{ fontSize: '11px', marginTop: 2, opacity: 0.7 }}>{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div style={{ padding: '12px 16px', background: '#1a0a0a', border: '1px solid #3a1a1a', borderRadius: 10, fontSize: '14px', color: '#f87171' }}>
                {error}
              </div>
            )}

            {upgradeRequired && (
              <div className="upgrade-banner">
                <div style={{ fontSize: '20px', marginBottom: 8 }}>✨</div>
                <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: 4 }}>Upgrade to keep generating</div>
                <div style={{ fontSize: '13px', color: '#888', marginBottom: 16 }}>Creator — $9/mo · Agency — $29/mo</div>
                <a
                  href="https://whop.com/your-product-url"
                  target="_blank"
                  style={{ display: 'inline-block', background: 'linear-gradient(135deg, #6366f1, #818cf8)', color: 'white', padding: '10px 24px', borderRadius: 10, fontWeight: 700, fontSize: '14px', textDecoration: 'none' }}
                >
                  Upgrade Now →
                </a>
              </div>
            )}

            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? (
                <span className="loading-text">✦ Generating high-converting copy...</span>
              ) : (
                '✦ Generate Offer Copy'
              )}
            </button>

            <div style={{ fontSize: '12px', color: '#444', textAlign: 'center' }}>
              Free plan: 5 generations · No credit card required
            </div>
          </form>
        </div>

        {/* Results Panel */}
        {output && (
          <div className="slide-up">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: '18px', fontWeight: 800 }}>Your Copy ✓</h2>
              <span style={{ fontSize: '12px', color: '#6366f1', fontWeight: 600 }}>Click to copy any item →</span>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, background: '#0d0d18', padding: 4, borderRadius: 10, marginBottom: 16, overflowX: 'auto' }}>
              {[
                { key: 'titles', label: '5 Titles' },
                { key: 'descriptions', label: '3 Descs' },
                { key: 'ctas', label: '3 CTAs' },
                { key: 'upsell', label: 'Upsell' },
                { key: 'buyer', label: '🎯 Buyer Win' },
              ].map(t => (
                <button
                  key={t.key}
                  className={`tab ${activeTab === t.key ? 'active' : ''}`}
                  onClick={() => setActiveTab(t.key as any)}
                  style={{ whiteSpace: 'nowrap', flex: 1 }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            {activeTab === 'titles' && (
              <div>
                <div style={{ fontSize: '12px', color: '#555', marginBottom: 12 }}>5 high-converting title options</div>
                {output.titles.map((title, i) => (
                  <div key={i} className="result-item">
                    <div>
                      <div style={{ fontSize: '11px', color: '#6366f1', fontWeight: 700, marginBottom: 4 }}>Option {i + 1}</div>
                      <div style={{ fontSize: '15px', fontWeight: 600, lineHeight: 1.4 }}>{title}</div>
                    </div>
                    <button
                      className="copy-btn"
                      onClick={() => copyToClipboard(title, `title-${i}`)}
                      style={{ flexShrink: 0 }}
                    >
                      {copied === `title-${i}` ? '✓' : 'Copy'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'descriptions' && (
              <div>
                <div style={{ fontSize: '12px', color: '#555', marginBottom: 12 }}>3 conversion-optimized descriptions</div>
                {output.descriptions.map((desc, i) => (
                  <div key={i} className="result-item" style={{ flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ fontSize: '11px', color: '#6366f1', fontWeight: 700 }}>Variant {i + 1}</div>
                      <button className="copy-btn" onClick={() => copyToClipboard(desc, `desc-${i}`)}>
                        {copied === `desc-${i}` ? '✓ Copied' : 'Copy'}
                      </button>
                    </div>
                    <div style={{ fontSize: '14px', lineHeight: 1.7, color: '#ccc' }}>{desc}</div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'ctas' && (
              <div>
                <div style={{ fontSize: '12px', color: '#555', marginBottom: 12 }}>3 call-to-action variants</div>
                {output.ctas.map((cta, i) => (
                  <div key={i} className="result-item">
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#a5b4fc' }}>{cta}</div>
                    <button className="copy-btn" onClick={() => copyToClipboard(cta, `cta-${i}`)} style={{ flexShrink: 0 }}>
                      {copied === `cta-${i}` ? '✓' : 'Copy'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'upsell' && (
              <div>
                <div style={{ fontSize: '12px', color: '#555', marginBottom: 12 }}>Ready-to-use upsell paragraph</div>
                <div className="result-item" style={{ flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>💰 Upsell Copy</span>
                    <button className="copy-btn" onClick={() => copyToClipboard(output.upsell, 'upsell')}>
                      {copied === 'upsell' ? '✓ Copied' : 'Copy All'}
                    </button>
                  </div>
                  <div style={{ fontSize: '14px', lineHeight: 1.8, color: '#ccc' }}>{output.upsell}</div>
                </div>
              </div>
            )}

            {activeTab === 'buyer' && (
              <div>
                <div style={{ fontSize: '12px', color: '#555', marginBottom: 12 }}>🎯 Buyer strategy to maximize value</div>
                <div className="result-item" style={{ flexDirection: 'column', background: 'linear-gradient(135deg, #0a0f1a, #0a1420)', borderColor: '#1a2a3a' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontSize: '11px', color: '#22d3ee', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Buyer Win Strategy</span>
                    <button className="copy-btn" onClick={() => copyToClipboard(output.buyerStrategy, 'buyer')}>
                      {copied === 'buyer' ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>
                  <div style={{ fontSize: '14px', lineHeight: 1.8, color: '#cce4f0' }}>{output.buyerStrategy}</div>
                </div>
                <div style={{ marginTop: 12, padding: '12px 14px', background: '#0a1a0a', border: '1px solid #1a3a1a', borderRadius: 10, fontSize: '13px', color: '#6ee7b7', lineHeight: 1.6 }}>
                  💡 <strong>Share this</strong> with buyers on your product page to increase purchase confidence and reduce refund requests.
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
