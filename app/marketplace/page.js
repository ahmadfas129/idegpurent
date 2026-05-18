'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { toast } from 'sonner'
import { Cpu, MapPin, Zap, HardDrive, Wifi, ShieldCheck, Search, Loader2, X, Server, Activity } from 'lucide-react'

function MarketplacePage() {
  const router = useRouter()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ model: '', location: '', minVram: 0, maxPrice: 5, verified: false, sort: 'pricePerHour' })
  const [selected, setSelected] = useState(null)
  const [renting, setRenting] = useState(false)
  const [hours, setHours] = useState(1)

  const load = async () => {
    setLoading(true)
    try {
      const p = new URLSearchParams()
      if (filters.model) p.set('model', filters.model)
      if (filters.location && filters.location !== 'all') p.set('location', filters.location)
      if (filters.minVram) p.set('minVram', filters.minVram)
      if (filters.maxPrice) p.set('maxPrice', filters.maxPrice)
      if (filters.verified) p.set('verified', 'true')
      p.set('sort', filters.sort)
      const r = await fetch('/api/gpus?' + p.toString())
      const d = await r.json()
      console.log('[marketplace] loaded', d.listings?.length, 'listings')
      setListings(Array.isArray(d.listings) ? d.listings : [])
    } catch (e) {
      console.error('[marketplace] load error', e)
      setListings([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [filters])

  const rent = async () => {
    setRenting(true)
    try {
      const r = await fetch('/api/rentals', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId: selected.id, hours, image: 'pytorch/pytorch:latest' })
      })
      const d = await r.json()
      if (!r.ok) {
        if (r.status === 401) { toast.error('Please sign in first'); router.push('/login'); return }
        throw new Error(d.error || 'Failed')
      }
      toast.success('GPU rented! Redirecting to dashboard...')
      setTimeout(() => router.push('/dashboard'), 1000)
    } catch (e) { toast.error(e.message) }
    finally { setRenting(false) }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="container mx-auto px-4 lg:px-8 py-10 flex-1">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">GPU Marketplace</h1>
            <p className="text-slate-600 mt-1">Compare {listings.length} live GPU offers from verified providers worldwide</p>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <Activity className="w-4 h-4 text-green-500" />
            <span className="font-medium text-slate-900">{listings.length}</span> listings online
          </div>
        </div>

        <div className="grid lg:grid-cols-[280px_1fr] gap-6">
          {/* FILTERS */}
          <Card className="p-5 rounded-2xl border border-slate-200 bg-white h-fit lg:sticky lg:top-20">
            <h3 className="font-semibold mb-4">Filters</h3>
            <div className="space-y-5">
              <div>
                <label className="text-xs font-semibold text-slate-700">GPU Model</label>
                <div className="relative mt-1.5">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input placeholder="e.g. H100, A100, 4090" value={filters.model} onChange={e => setFilters({...filters, model: e.target.value})} className="pl-9" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Location</label>
                <Select value={filters.location || 'all'} onValueChange={v => setFilters({...filters, location: v === 'all' ? '' : v})}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All locations</SelectItem>
                    {['US-East','US-West','EU-Central','EU-West','Asia-Tokyo','Asia-Singapore','Canada','Brazil'].map(l => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 flex justify-between"><span>Min VRAM</span><span className="text-slate-500">{filters.minVram} GB</span></label>
                <Slider value={[filters.minVram]} max={80} step={4} onValueChange={v => setFilters({...filters, minVram: v[0]})} className="mt-3" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 flex justify-between"><span>Max $/hr</span><span className="text-slate-500">${filters.maxPrice}</span></label>
                <Slider value={[filters.maxPrice]} min={0.1} max={5} step={0.1} onValueChange={v => setFilters({...filters, maxPrice: v[0]})} className="mt-3" />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Verified only</label>
                <button onClick={() => setFilters({...filters, verified: !filters.verified})} className={`w-10 h-5 rounded-full transition ${filters.verified ? 'bg-blue-600' : 'bg-slate-300'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white transition ml-0.5 ${filters.verified ? 'translate-x-5' : ''}`} />
                </button>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Sort by</label>
                <Select value={filters.sort} onValueChange={v => setFilters({...filters, sort: v})}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pricePerHour">Price (low to high)</SelectItem>
                    <SelectItem value="teraflops">Performance</SelectItem>
                    <SelectItem value="reliability">Reliability</SelectItem>
                    <SelectItem value="vram">VRAM</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" className="w-full" onClick={() => setFilters({ model:'', location:'', minVram:0, maxPrice:5, verified:false, sort:'pricePerHour' })}>Reset</Button>
            </div>
          </Card>

          {/* LISTINGS */}
          <div>
            {loading ? (
              <div className="flex items-center justify-center p-12"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>
            ) : (
              <div className="grid gap-3">
                {listings.map(l => (
                  <Card key={l.id} className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-blue-300 hover:shadow-md transition">
                    <div className="flex flex-wrap items-center gap-5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white">
                          <Cpu className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="font-bold text-base">{l.gpuCount}× {l.gpuModel}</div>
                          <div className="text-xs text-slate-500">by {l.host}</div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
                        <span className="flex items-center gap-1.5"><HardDrive className="w-3.5 h-3.5" />{l.vram * l.gpuCount}GB VRAM</span>
                        <span className="flex items-center gap-1.5"><Server className="w-3.5 h-3.5" />{l.cpuCores}C / {l.ramGb}GB RAM</span>
                        <span className="flex items-center gap-1.5"><Wifi className="w-3.5 h-3.5" />{l.netDown}/{l.netUp} Mbps</span>
                        <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{l.location}</span>
                        <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" />{l.dlperf} DLPerf</span>
                      </div>
                      <div className="flex-1" />
                      <div className="flex items-center gap-3">
                        {l.verified && <Badge className="bg-green-100 text-green-700 border-green-200"><ShieldCheck className="w-3 h-3 mr-1" />Verified</Badge>}
                        <Badge variant="outline" className="border-slate-200 text-slate-600">{l.reliability}% uptime</Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-600">${l.pricePerHour}</div>
                        <div className="text-xs text-slate-500">/hour</div>
                      </div>
                      <Button onClick={() => { setSelected(l); setHours(1) }} className="bg-blue-600 hover:bg-blue-700">Rent</Button>
                    </div>
                  </Card>
                ))}
                {listings.length === 0 && (
                  <Card className="p-12 text-center text-slate-500">No GPUs match your filters. Try widening your search.</Card>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RENT MODAL */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <Card className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold">Rent {selected.gpuCount}× {selected.gpuModel}</h3>
                <p className="text-sm text-slate-500 mt-0.5">Hosted by {selected.host} • {selected.location}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 hover:bg-slate-100 rounded"><X className="w-5 h-5" /></button>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-lg bg-slate-50"><div className="text-xs text-slate-500">VRAM</div><div className="font-semibold">{selected.vram * selected.gpuCount} GB</div></div>
              <div className="p-3 rounded-lg bg-slate-50"><div className="text-xs text-slate-500">DLPerf</div><div className="font-semibold">{selected.dlperf}</div></div>
              <div className="p-3 rounded-lg bg-slate-50"><div className="text-xs text-slate-500">Reliability</div><div className="font-semibold">{selected.reliability}%</div></div>
              <div className="p-3 rounded-lg bg-slate-50"><div className="text-xs text-slate-500">Disk</div><div className="font-semibold">{selected.diskGb} GB</div></div>
            </div>
            <div className="mt-5">
              <label className="text-sm font-semibold flex justify-between"><span>Duration</span><span className="text-slate-500">{hours} hour{hours>1?'s':''}</span></label>
              <Slider value={[hours]} min={1} max={168} step={1} onValueChange={v => setHours(v[0])} className="mt-3" />
            </div>
            <div className="mt-5 p-4 rounded-xl bg-blue-50 flex items-center justify-between">
              <span className="text-sm text-slate-700">Total estimated cost</span>
              <span className="text-2xl font-bold text-blue-700">${(selected.pricePerHour * hours).toFixed(2)}</span>
            </div>
            <Button onClick={rent} disabled={renting} className="w-full mt-5 bg-blue-600 hover:bg-blue-700 h-11">
              {renting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Launch instance
            </Button>
          </Card>
        </div>
      )}
      <Footer />
    </div>
  )
}

export default MarketplacePage
