'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { toast } from 'sonner'
import { Loader2, CheckCircle2 } from 'lucide-react'

function SignupPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const logo = process.env.NEXT_PUBLIC_LOGO_URL

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Signup failed')
      toast.success('Account created! Welcome to idleGPUrent.')
      router.push('/dashboard')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 grid lg:grid-cols-2 hero-grid">
        <div className="hidden lg:flex flex-col justify-center p-12 bg-gradient-to-br from-blue-600 to-cyan-600 text-white">
          <h2 className="text-4xl font-bold leading-tight">Join the decentralized GPU cloud</h2>
          <p className="mt-4 text-blue-100 text-lg">Get $5 in free credits and start training in minutes.</p>
          <ul className="mt-8 space-y-3">
            {['Access to 10,000+ GPUs worldwide','Up to 80% cheaper than AWS','Per-second billing','SSH + Jupyter included','Verified host network'].map(f => (
              <li key={f} className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5" />{f}</li>
            ))}
          </ul>
        </div>
        <div className="flex items-center justify-center p-6">
          <Card className="w-full max-w-md p-8 rounded-2xl border border-slate-200 shadow-xl bg-white">
            <div className="flex items-center gap-2.5 mb-6">
              <img src={logo} alt="" className="h-10 w-10 rounded-lg object-cover ring-1 ring-slate-200" />
              <span className="font-bold text-xl">idle<span className="gradient-text">GPU</span>rent</span>
            </div>
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="text-sm text-slate-500 mt-1">$5 free credits, no card required</p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={name} onChange={e => setName(e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} className="mt-1.5" />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 h-11">
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Create account
              </Button>
            </form>
            <p className="mt-6 text-sm text-center text-slate-600">
              Already have an account? <Link href="/login" className="text-blue-600 font-medium hover:underline">Sign in</Link>
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default SignupPage
