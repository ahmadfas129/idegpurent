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
import { Loader2 } from 'lucide-react'

function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const logo = process.env.NEXT_PUBLIC_LOGO_URL

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Login failed')
      toast.success('Welcome back!')
      router.push(data.user.role === 'admin' ? '/admin' : '/dashboard')
    } catch (e) {
      toast.error(e.message)
    } finally { setLoading(false) }
  }

  const fillDemo = (type) => {
    if (type === 'admin') { setEmail('admin@idlegpurent.com'); setPassword('@Abc123456') }
    else { setEmail('demo@idlegpurent.com'); setPassword('demo1234') }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12 hero-grid">
        <Card className="w-full max-w-md p-8 rounded-2xl border border-slate-200 shadow-xl bg-white">
          <div className="flex items-center gap-2.5 mb-6">
            <img src={logo} alt="" className="h-10 w-10 rounded-lg object-cover ring-1 ring-slate-200" />
            <span className="font-bold text-xl">idle<span className="gradient-text">GPU</span>rent</span>
          </div>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-slate-500 mt-1">Sign in to access your GPU dashboard</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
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
              Sign in
            </Button>
          </form>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button onClick={() => fillDemo('admin')} className="text-xs p-2.5 rounded-lg border border-slate-200 hover:border-blue-300 text-slate-600">Use admin demo</button>
            <button onClick={() => fillDemo('user')} className="text-xs p-2.5 rounded-lg border border-slate-200 hover:border-blue-300 text-slate-600">Use user demo</button>
          </div>
          <p className="mt-6 text-sm text-center text-slate-600">
            Don't have an account? <Link href="/signup" className="text-blue-600 font-medium hover:underline">Sign up</Link>
          </p>
        </Card>
      </div>
    </div>
  )
}

export default LoginPage
