'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import {
  Cpu, Zap, Globe, Shield, TrendingDown, Layers, Server, Activity,
  CheckCircle2, ArrowRight, Boxes, Network, Container, BrainCircuit,
  BarChart3, Lock, Sparkles, ChevronRight
} from 'lucide-react'

const Home = () => {
  const [stats, setStats] = useState({ total: 0, verified: 0, byModel: [] })

  useEffect(() => {
    fetch('/api/gpus/stats').then(r => r.json()).then(setStats).catch(() => {})
  }, [])

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden hero-grid">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/40 via-transparent to-cyan-50/40 pointer-events-none" />
        <div className="container mx-auto px-4 lg:px-8 pt-20 pb-24 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200 mb-5">
                <Sparkles className="w-3 h-3 mr-1.5" />
                Decentralized GPU Cloud — Now in 30+ regions
              </Badge>
              <h1 className="text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05]">
                Rent the world's <span className="gradient-text">cheapest GPUs</span> for AI & ML
              </h1>
              <p className="mt-6 text-lg text-slate-600 max-w-xl leading-relaxed">
                idleGPUrent is a decentralized marketplace for high-performance GPU compute. Access H100s, A100s,
                and RTX 4090s on-demand at up to <strong className="text-slate-900">80% lower cost</strong> than AWS, GCP, or Azure.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/marketplace">
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 glow h-12 px-7 text-base">
                    Browse Marketplace <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="lg" variant="outline" className="h-12 px-7 text-base border-slate-300">
                    Start free — $5 credit
                  </Button>
                </Link>
              </div>
              <div className="mt-10 flex flex-wrap gap-6 text-sm">
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> No commitments</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> Per-second billing</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-600" /> SSH + Jupyter</div>
              </div>
            </div>

            {/* Hero Card / Floating GPU Marketplace Preview */}
            <div className="relative">
              <div className="absolute -inset-6 bg-gradient-to-tr from-blue-200/40 to-cyan-200/40 rounded-3xl blur-2xl" />
              <Card className="relative rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
                <div className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                      <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                    </div>
                    <span className="ml-2 text-xs font-mono text-slate-400">marketplace.idlegpurent.com</span>
                  </div>
                  <Badge className="bg-green-500/20 text-green-400 border-0"><span className="w-1.5 h-1.5 rounded-full bg-green-400 mr-1.5 pulse-soft" />Live</Badge>
                </div>
                <div className="p-5 space-y-3 bg-white">
                  {[
                    { gpu: 'H100 SXM5 ×8', vram: '640 GB', loc: 'US-East', price: '$2.18/hr', rel: 99.8, color: 'blue' },
                    { gpu: 'A100 80GB ×4', vram: '320 GB', loc: 'EU-Central', price: '$1.49/hr', rel: 99.2, color: 'cyan' },
                    { gpu: 'RTX 4090 ×2', vram: '48 GB', loc: 'Asia-Tokyo', price: '$0.41/hr', rel: 98.5, color: 'indigo' },
                    { gpu: 'L40S ×4', vram: '192 GB', loc: 'US-West', price: '$0.98/hr', rel: 99.1, color: 'sky' },
                  ].map((r, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-sm transition group">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br from-${r.color}-500 to-${r.color}-600 flex items-center justify-center`}>
                          <Cpu className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="font-semibold text-sm">{r.gpu}</div>
                          <div className="text-xs text-slate-500">{r.vram} • {r.loc} • {r.rel}% uptime</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-blue-600 text-sm">{r.price}</div>
                        <button className="text-xs text-slate-400 group-hover:text-blue-600">Rent →</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-5 pb-4 flex items-center justify-between text-xs text-slate-500">
                  <span>{stats.total || '2,500+'} listings • {stats.verified || '1,800+'} verified</span>
                  <Link href="/marketplace" className="text-blue-600 font-medium hover:underline">View all →</Link>
                </div>
              </Card>
              {/* Floating mini cards */}
              <Card className="absolute -left-6 -bottom-6 hidden lg:flex p-3 rounded-xl shadow-lg border border-slate-200 bg-white float items-center gap-3 max-w-[200px]">
                <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
                  <TrendingDown className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <div className="text-xs text-slate-500">vs AWS p4d</div>
                  <div className="font-bold text-sm text-green-600">−82% cheaper</div>
                </div>
              </Card>
              <Card className="absolute -right-4 -top-4 hidden lg:flex p-3 rounded-xl shadow-lg border border-slate-200 bg-white float items-center gap-3" style={{animationDelay: '2s'}}>
                <Activity className="w-4 h-4 text-blue-600" />
                <div className="text-xs">
                  <div className="font-bold text-slate-900">12,847 GPUs</div>
                  <div className="text-slate-500">online now</div>
                </div>
              </Card>
            </div>
          </div>

          {/* Trust strip */}
          <div className="mt-20 pt-10 border-t border-slate-200">
            <p className="text-center text-xs uppercase tracking-widest text-slate-500 font-semibold mb-6">Trusted by leading AI teams</p>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-8 items-center opacity-70">
              {['Anthropic', 'StabilityAI', 'HuggingFace', 'Together', 'Replicate', 'Modal'].map(n => (
                <div key={n} className="text-center font-semibold text-slate-400 text-sm tracking-wide">{n}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURE TILES */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="bg-cyan-100 text-cyan-700 border-cyan-200 mb-4">Platform</Badge>
            <h2 className="text-4xl font-bold tracking-tight">Built for serious AI workloads</h2>
            <p className="mt-4 text-slate-600 max-w-2xl mx-auto">A complete decentralized cloud stack — from raw GPU rental to managed Kubernetes deployments.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Boxes, title: 'GPU Marketplace', desc: 'Browse thousands of GPUs from independent hosts worldwide. Filter by price, performance, location.', color: 'blue' },
              { icon: BrainCircuit, title: 'AI Model Training', desc: 'Train LLMs, diffusion models, and ML pipelines on dedicated bare-metal GPU clusters.', color: 'cyan' },
              { icon: Container, title: 'Container Deploys', desc: 'Launch any Docker image — PyTorch, TensorFlow, vLLM, or your own custom container.', color: 'indigo' },
              { icon: Network, title: 'Kubernetes Ready', desc: 'Deploy and orchestrate multi-node GPU workloads with K8s and Slurm support.', color: 'sky' },
              { icon: Server, title: 'Decentralized Cloud', desc: 'Geo-distributed compute mesh across 30+ countries. No vendor lock-in.', color: 'blue' },
              { icon: BarChart3, title: 'Infra Analytics', desc: 'Real-time GPU utilization, cost tracking, throughput, and SLA monitoring.', color: 'cyan' },
              { icon: Lock, title: 'Verified Hosts', desc: 'Encrypted volumes, verified machines, and reliability scores on every listing.', color: 'indigo' },
              { icon: Zap, title: 'Instant Provisioning', desc: 'SSH or Jupyter access in under 60 seconds. No queues, no waitlists.', color: 'sky' },
              { icon: Globe, title: 'API & SDK', desc: 'Programmatic access via REST API, Python SDK, and CLI. Webhook events included.', color: 'blue' },
            ].map((f, i) => (
              <Card key={i} className="p-6 rounded-2xl border border-slate-200 bg-white hover:shadow-lg hover:-translate-y-0.5 transition">
                <div className={`w-12 h-12 rounded-xl bg-${f.color}-100 flex items-center justify-center mb-4`}>
                  <f.icon className={`w-6 h-6 text-${f.color}-600`} />
                </div>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* GPU SHOWCASE */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="bg-blue-100 text-blue-700 border-blue-200 mb-4">Hardware</Badge>
              <h2 className="text-4xl font-bold tracking-tight">Every GPU you need.<br />At <span className="gradient-text">marketplace prices</span>.</h2>
              <p className="mt-5 text-slate-600 leading-relaxed">From NVIDIA H100s for frontier LLM training to RTX 4090s for stable diffusion inference. All sourced from a global mesh of verified providers — competing on price 24/7.</p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                {[
                  { label: 'GPUs online', val: '12,847' },
                  { label: 'Avg savings', val: '78%' },
                  { label: 'Avg uptime', val: '99.4%' },
                  { label: 'Regions', val: '30+' },
                ].map(s => (
                  <div key={s.label} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="text-2xl font-bold gradient-text">{s.val}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
              <Link href="/marketplace">
                <Button className="mt-8 bg-blue-600 hover:bg-blue-700" size="lg">Explore GPU Marketplace <ChevronRight className="w-4 h-4 ml-1" /></Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { name: 'H100', spec: '80GB HBM3', tf: '989 TF', price: '$2.18/hr', g: 'from-blue-500 to-blue-700' },
                { name: 'A100', spec: '80GB HBM2e', tf: '624 TF', price: '$1.49/hr', g: 'from-cyan-500 to-blue-600' },
                { name: 'RTX 4090', spec: '24GB GDDR6X', tf: '165 TF', price: '$0.41/hr', g: 'from-indigo-500 to-blue-600' },
                { name: 'L40S', spec: '48GB GDDR6', tf: '362 TF', price: '$0.98/hr', g: 'from-sky-500 to-cyan-600' },
              ].map(g => (
                <Card key={g.name} className="overflow-hidden rounded-2xl border border-slate-200 hover:shadow-lg transition">
                  <div className={`h-24 bg-gradient-to-br ${g.g} flex items-center justify-center`}>
                    <Cpu className="w-10 h-10 text-white/90" />
                  </div>
                  <div className="p-4">
                    <div className="font-bold">{g.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{g.spec}</div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-slate-600">{g.tf}</span>
                      <span className="font-bold text-blue-600 text-sm">{g.price}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRICING TEASER */}
      <section className="py-24 bg-gradient-to-b from-slate-50 to-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-14">
            <Badge className="bg-blue-100 text-blue-700 border-blue-200 mb-4">Pricing</Badge>
            <h2 className="text-4xl font-bold tracking-tight">Simple, transparent plans</h2>
            <p className="mt-4 text-slate-600">Pay only for what you use. Cancel anytime.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { id: 'starter', name: 'Starter', price: 49, desc: 'For individual researchers', features: ['1 GPU deployment', '100 GPU credits/mo', 'Basic analytics', 'Email support'] },
              { id: 'professional', name: 'Professional', price: 199, desc: 'For growing teams', features: ['5 GPU deployments', '500 GPU credits/mo', 'Kubernetes support', 'Team collaboration', 'API access'], featured: true },
              { id: 'enterprise', name: 'Enterprise', price: 599, desc: 'For large-scale AI', features: ['Unlimited deployments', '2000 GPU credits/mo', 'Dedicated marketplace', 'Priority infra', 'Dedicated support'] },
            ].map(p => (
              <Card key={p.id} className={`p-7 rounded-2xl ${p.featured ? 'border-blue-500 border-2 shadow-xl scale-105 bg-white' : 'border-slate-200 bg-white'}`}>
                {p.featured && <Badge className="bg-blue-600 text-white mb-3">Most Popular</Badge>}
                <h3 className="font-bold text-xl">{p.name}</h3>
                <p className="text-sm text-slate-500 mt-1">{p.desc}</p>
                <div className="mt-5">
                  <span className="text-4xl font-bold">${p.price}</span>
                  <span className="text-slate-500 text-sm">/month</span>
                </div>
                <ul className="mt-5 space-y-2.5">
                  {p.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-700">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/pricing"><Button className={`w-full mt-6 ${p.featured ? 'bg-blue-600 hover:bg-blue-700' : ''}`} variant={p.featured ? 'default' : 'outline'}>Get {p.name}</Button></Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-14">
            <Badge className="bg-cyan-100 text-cyan-700 border-cyan-200 mb-4">Testimonials</Badge>
            <h2 className="text-4xl font-bold tracking-tight">Loved by AI engineers worldwide</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { q: 'We cut our LLM training costs by 76% switching from AWS. Setup took 5 minutes.', a: 'Sarah Chen', r: 'ML Lead, Vector Labs' },
              { q: 'The marketplace prices are insane. Got an 8x H100 box for less than a single AWS A100.', a: 'Marcus Webb', r: 'CTO, NeuralCraft' },
              { q: 'Reliability scores and verified hosts make this feel like a real cloud, not a hobby project.', a: 'Priya Anand', r: 'Research Engineer, OpenAcre' },
            ].map((t, i) => (
              <Card key={i} className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
                <div className="text-blue-600 mb-3">★★★★★</div>
                <p className="text-slate-700 leading-relaxed">"{t.q}"</p>
                <div className="mt-5 pt-4 border-t border-slate-200">
                  <div className="font-semibold text-sm">{t.a}</div>
                  <div className="text-xs text-slate-500">{t.r}</div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 bg-slate-50">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center mb-12">
            <Badge className="bg-blue-100 text-blue-700 border-blue-200 mb-4">FAQ</Badge>
            <h2 className="text-4xl font-bold tracking-tight">Frequently asked questions</h2>
          </div>
          <Accordion type="single" collapsible className="space-y-3">
            {[
              { q: 'How is idleGPUrent cheaper than AWS or GCP?', a: 'We aggregate idle GPU capacity from independent providers worldwide. They compete on price, you get up to 80% savings — without sacrificing performance.' },
              { q: 'Do I need a credit card to start?', a: 'No. Sign up and get $5 in credits to try out the platform on real hardware.' },
              { q: 'Which GPUs are available?', a: 'H100, H200, A100, A6000, L40S, RTX 4090, 3090, 4080 and more. New providers come online daily.' },
              { q: 'How does billing work?', a: 'Per-second billing. You only pay while your container is running. Subscriptions add monthly credits.' },
              { q: 'Is my data secure?', a: 'Yes — all containers run in isolated environments with encrypted volumes. Verified hosts undergo additional security checks.' },
              { q: 'Can I deploy with Kubernetes?', a: 'Absolutely. Professional and Enterprise plans include managed K8s and Slurm orchestration.' },
            ].map((f, i) => (
              <AccordionItem key={i} value={`q${i}`} className="border border-slate-200 bg-white rounded-xl px-5">
                <AccordionTrigger className="font-semibold text-left hover:no-underline">{f.q}</AccordionTrigger>
                <AccordionContent className="text-slate-600 leading-relaxed">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden gradient-bg p-12 lg:p-16 text-center">
            <div className="absolute inset-0 hero-grid opacity-20" />
            <div className="relative">
              <h2 className="text-4xl lg:text-5xl font-bold text-white tracking-tight">Start training in 60 seconds</h2>
              <p className="mt-4 text-blue-100 text-lg max-w-2xl mx-auto">Join thousands of teams running AI workloads on the world's most affordable GPU cloud.</p>
              <div className="mt-8 flex flex-wrap gap-3 justify-center">
                <Link href="/signup"><Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 h-12 px-8 text-base">Create free account</Button></Link>
                <Link href="/marketplace"><Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 h-12 px-8 text-base">Browse GPUs</Button></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

function App() {
  return <Home />
}

export default App
