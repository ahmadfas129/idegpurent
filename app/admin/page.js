'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/navbar'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, Users, Server, DollarSign, Activity, Shield, Cpu, TrendingUp } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell, AreaChart, Area } from 'recharts'

function AdminPage() {
  const router = useRouter()
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      const me = await (await fetch('/api/auth/me')).json()
      if (!me.user) { router.push('/login'); return }
      if (me.user.role !== 'admin') { router.push('/dashboard'); return }
      const s = await (await fetch('/api/admin/stats')).json()
      setStats(s)
      const u = await (await fetch('/api/admin/users')).json()
      setUsers(u.users || [])
      setLoading(false)
    })()
  }, [])

  if (loading) return (
    <div className="min-h-screen flex flex-col"><Navbar /><div className="flex-1 flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div></div>
  )

  const revenueData = Array.from({ length: 12 }, (_, i) => ({
    m: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i],
    revenue: Math.floor(Math.random() * 50000 + 20000),
  }))
  const COLORS = ['#2563EB','#06B6D4','#6366F1','#0EA5E9']
  const gpuMix = [
    { name: 'H100', value: 30 },
    { name: 'A100', value: 25 },
    { name: 'RTX 4090', value: 25 },
    { name: 'Other', value: 20 },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="container mx-auto px-4 lg:px-8 py-10 flex-1">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-blue-600" />
          <Badge className="bg-blue-100 text-blue-700 border-blue-200">Admin</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Platform overview</h1>
        <p className="text-slate-600 mt-1">Decentralized GPU marketplace operations</p>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mt-8">
          {[
            { label: 'Total users', val: stats?.users || 0, icon: Users, color: 'blue' },
            { label: 'GPU listings', val: stats?.listings || 0, icon: Server, color: 'cyan' },
            { label: 'Total rentals', val: stats?.rentals || 0, icon: Cpu, color: 'indigo' },
            { label: 'Revenue', val: `$${(stats?.revenue || 0).toFixed(2)}`, icon: DollarSign, color: 'sky' },
            { label: 'Active subs', val: stats?.subscriptions || 0, icon: TrendingUp, color: 'blue' },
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

        <div className="grid lg:grid-cols-3 gap-4 mt-6">
          <Card className="lg:col-span-2 p-6 rounded-2xl border border-slate-200 bg-white">
            <h3 className="font-semibold mb-4">Marketplace revenue (12 months)</h3>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={revenueData}>
                <defs><linearGradient id="r1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4}/><stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/></linearGradient></defs>
                <XAxis dataKey="m" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Area type="monotone" dataKey="revenue" stroke="#06B6D4" fill="url(#r1)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
          <Card className="p-6 rounded-2xl border border-slate-200 bg-white">
            <h3 className="font-semibold mb-4">GPU mix</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={gpuMix} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value">
                  {gpuMix.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-2 text-xs mt-2">
              {gpuMix.map((g, i) => (
                <div key={g.name} className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{background: COLORS[i]}} />{g.name} ({g.value}%)</div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="mt-6 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-semibold">Users</h3>
            <span className="text-sm text-slate-500">{users.length} total</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr><th className="text-left p-3 font-medium">Name</th><th className="text-left p-3 font-medium">Email</th><th className="text-left p-3 font-medium">Role</th><th className="text-left p-3 font-medium">Subscription</th><th className="text-left p-3 font-medium">Created</th></tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-t border-slate-100">
                    <td className="p-3 font-medium">{u.name}</td>
                    <td className="p-3 text-slate-600">{u.email}</td>
                    <td className="p-3"><Badge className={u.role === 'admin' ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-slate-100 text-slate-700 border-slate-200'}>{u.role}</Badge></td>
                    <td className="p-3 text-slate-600">{u.subscription?.planId || '—'}</td>
                    <td className="p-3 text-slate-500 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default AdminPage
