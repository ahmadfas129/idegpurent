'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { CheckCircle2, Loader2, X } from 'lucide-react'

const plans = [
  { id: 'starter', name: 'Starter', price: 49, desc: 'For individual researchers and side projects.',
    features: ['1 concurrent GPU deployment','100 GPU credits / month','Basic infrastructure analytics','SSH + Jupyter access','Email support'],
    missing: ['Kubernetes orchestration','Team collaboration','API access'] },
  { id: 'professional', name: 'Professional', price: 199, desc: 'For growing AI teams shipping models.',
    features: ['5 concurrent GPU deployments','500 GPU credits / month','Advanced AI infrastructure dashboards','Kubernetes & Slurm support','Team collaboration (10 seats)','Full API access','Priority email support'],
    missing: ['Dedicated marketplace access'],
    featured: true },
  { id: 'enterprise', name: 'Enterprise', price: 599, desc: 'For large-scale AI infrastructure.',
    features: ['Unlimited GPU deployments','2000 GPU credits / month','Dedicated GPU marketplace access','Priority infrastructure provisioning','Custom integrations','Dedicated success manager','24/7 SLA support','SSO & audit logs'],
    missing: [] }
]

function PricingPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(null)

  const subscribe = async (planId) => {
    setLoading(planId)
    try {
      const me = await (await fetch('/api/auth/me')).json()
      if (!me.user) { toast.error('Please sign in first'); router.push('/login'); return }
      const r = await fetch('/api/stripe/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId })
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.error || 'Failed')
      window.location.href = d.url
    } catch (e) { toast.error(e.message) }
    finally { setLoading(null) }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 hero-grid">
        <div className="container mx-auto px-4 lg:px-8 py-16">
          <div className="text-center mb-12">
            <Badge className="bg-blue-100 text-blue-700 border-blue-200 mb-4">Pricing</Badge>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight">Plans for every AI team</h1>
            <p className="mt-4 text-slate-600 max-w-2xl mx-auto">Subscriptions add monthly GPU credits to your account. You can also pay-as-you-go on the marketplace.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {plans.map(p => (
              <Card key={p.id} className={`p-8 rounded-2xl bg-white relative ${p.featured ? 'border-2 border-blue-500 shadow-2xl lg:scale-105' : 'border border-slate-200'}`}>
                {p.featured && <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white border-0">Most Popular</Badge>}
                <h3 className="text-2xl font-bold">{p.name}</h3>
                <p className="text-sm text-slate-500 mt-1">{p.desc}</p>
                <div className="mt-6">
                  <span className="text-5xl font-bold">${p.price}</span>
                  <span className="text-slate-500 ml-1">/month</span>
                </div>
                <Button disabled={loading === p.id} onClick={() => subscribe(p.id)} className={`w-full mt-6 h-11 ${p.featured ? 'bg-blue-600 hover:bg-blue-700' : ''}`} variant={p.featured ? 'default' : 'outline'}>
                  {loading === p.id ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Subscribe to {p.name}
                </Button>
                <div className="mt-7 space-y-3">
                  {p.features.map(f => (
                    <div key={f} className="flex items-start gap-2.5 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                  {p.missing.map(f => (
                    <div key={f} className="flex items-start gap-2.5 text-sm opacity-50">
                      <X className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                      <span className="line-through">{f}</span>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
          <p className="text-center text-sm text-slate-500 mt-10">All plans billed monthly. Cancel anytime. Stripe test mode active — use card <code className="bg-slate-100 px-1.5 py-0.5 rounded">4242 4242 4242 4242</code>.</p>
        </div>
      </div>
      <Footer />
    </div>
  )
}

export default PricingPage
