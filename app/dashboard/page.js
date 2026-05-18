'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/navbar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Cpu, Activity, DollarSign, Server, ChevronRight, StopCircle, Plus, Loader2, Terminal } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, AreaChart, Area, Tooltip, BarChart, Bar } from 'recharts'

function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [rentals, setRentals] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      const me = await (await fetch('/api/auth/me')).json()
      if (!me.user) { router.push('/login'); return }
      setUser(me.user)
      const r = await (await fetch('/api/rentals')).json()
      setRentals(r.rentals || [])
      setLoading(false)
    })()
  }, [])

  const stop = async (id) => {
    await fetch(`/api/rentals/${id}/stop`, { method: 'POST' })
    toast.success('Instance stopped')
    const r = await (await fetch('/api/rentals')).json()
    setRentals(r.rentals || [])
  }

  const active = rentals.filter(r => r.status === 'running')
  const totalSpent = rentals.reduce((s, r) => s + (r.totalCost || 0), 0)

  // Mock chart data
  const usageData = Array.from({ length: 14 }, (_, i) => ({
    day: `D${i+1}`,
    hours: Math.floor(Math.random() * 24 + 5),
    cost: +(Math.random() * 50 + 10).toFixed(2),
  }))
  const utilizationData = Array.from({ length: 24 }, (_, i) => ({
    h: `${i}h`, util: Math.floor(60 + Math.random() * 40),
  }))

  if (loading) return (
    <div className="min-h-screen flex flex-col"><Navbar /><div className="flex-1 flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div></div>
  )

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="container mx-auto px-4 lg:px-8 py-10 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user?.name?.split(' ')[0]}</h1>
            <p className="text-slate-600 mt-1">Your GPU compute dashboard</p>
          </div>
          <Link href="/marketplace"><Button className="bg-blue-600 hover:bg-blue-700"><Plus className="w-4 h-4 mr-2" />Rent new GPU</Button></Link>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Active instances', val: active.length, icon: Server, color: 'blue' },
            { label: 'Total rentals', val: rentals.length, icon: Activity, color: 'cyan' },
            { label: 'Total spent', val: `$${totalSpent.toFixed(2)}`, icon: DollarSign, color: 'indigo' },
            { label: 'Plan', val: user?.subscription?.planId ? user.subscription.planId : 'Free', icon: Cpu, color: 'sky' },
          ].map(s => (
            <Card key={s.label} className="p-5 rounded-2xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">{s.label}</span>
                <div className={`w-9 h-9 rounded-lg bg-${s.color}-100 flex items-center justify-center`}>
                  <s.icon className={`w-4 h-4 text-${s.color}-600`} />
                </div>
              </div>
              <div className="mt-3 text-2xl font-bold">{s.val}</div>
            </Card>
          ))}
        </div>

        {/* CHARTS */}
        <div className="grid lg:grid-cols-3 gap-4 mb-8">
          <Card className="lg:col-span-2 p-6 rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Compute usage (last 14 days)</h3>
              <Badge className="bg-blue-100 text-blue-700 border-blue-200">Hours</Badge>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={usageData}>
                <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2563EB" stopOpacity={0.4}/><stop offset="95%" stopColor="#2563EB" stopOpacity={0}/></linearGradient></defs>
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Area type="monotone" dataKey="hours" stroke="#2563EB" fill="url(#g1)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
          <Card className="p-6 rounded-2xl border border-slate-200 bg-white">
            <h3 className="font-semibold mb-4">GPU utilization (24h)</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={utilizationData}>
                <XAxis dataKey="h" stroke="#94a3b8" fontSize={10} interval={3} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="util" fill="#06B6D4" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* RENTALS */}
        <Card className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-semibold">Your GPU instances</h3>
            <span className="text-sm text-slate-500">{rentals.length} total</span>
          </div>
          {rentals.length === 0 ? (
            <div className="p-12 text-center">
              <Cpu className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600">No GPU rentals yet</p>
              <Link href="/marketplace"><Button className="mt-4 bg-blue-600 hover:bg-blue-700">Browse marketplace <ChevronRight className="w-4 h-4 ml-1" /></Button></Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {rentals.map(r => (
                <div key={r.id} className="p-5 flex flex-wrap items-center gap-4 hover:bg-slate-50">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white"><Cpu className="w-5 h-5" /></div>
                  <div className="flex-1 min-w-[200px]">
                    <div className="font-semibold">{r.gpuCount}× {r.gpuModel}</div>
                    <div className="text-xs text-slate-500 flex flex-wrap gap-3 mt-0.5">
                      <span>{r.host} • {r.location}</span>
                      <span className="flex items-center gap-1 font-mono"><Terminal className="w-3 h-3" />ssh -p {r.sshPort} root@{r.ipAddress}</span>
                    </div>
                  </div>
                  <div className="text-sm">
                    <div className="text-slate-500 text-xs">Duration</div>
                    <div className="font-semibold">{r.hours}h</div>
                  </div>
                  <div className="text-sm">
                    <div className="text-slate-500 text-xs">Cost</div>
                    <div className="font-semibold text-blue-600">${r.totalCost}</div>
                  </div>
                  <Badge className={r.status === 'running' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-slate-100 text-slate-600 border-slate-200'}>
                    {r.status === 'running' && <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 pulse-soft" />}
                    {r.status}
                  </Badge>
                  {r.status === 'running' && (
                    <Button onClick={() => stop(r.id)} variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50"><StopCircle className="w-4 h-4 mr-1.5" />Stop</Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

export default DashboardPage
