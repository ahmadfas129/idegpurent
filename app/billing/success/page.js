'use client'
import { useEffect, useState, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import Navbar from '@/components/navbar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CheckCircle2, Loader2, ChevronRight } from 'lucide-react'

function SuccessInner() {
  const params = useSearchParams()
  const sessionId = params.get('session_id')
  const [data, setData] = useState(null)

  useEffect(() => {
    if (sessionId) {
      fetch(`/api/stripe/session?session_id=${sessionId}`).then(r => r.json()).then(setData)
    }
  }, [sessionId])

  return (
    <Card className="max-w-lg w-full p-10 rounded-2xl border border-slate-200 bg-white shadow-xl text-center">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
        <CheckCircle2 className="w-10 h-10 text-green-600" />
      </div>
      <h1 className="text-3xl font-bold mt-6">Subscription activated!</h1>
      <p className="text-slate-600 mt-2">Thank you. Your GPU credits are being provisioned now.</p>
      {data && (
        <div className="mt-6 p-4 rounded-xl bg-slate-50 text-left text-sm space-y-1.5">
          <div className="flex justify-between"><span className="text-slate-500">Plan</span><span className="font-semibold capitalize">{data.planId}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Amount</span><span className="font-semibold">${(data.amount / 100).toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Email</span><span className="font-semibold">{data.customer_email}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="font-semibold text-green-600">{data.status}</span></div>
        </div>
      )}
      {!data && sessionId && <Loader2 className="w-5 h-5 animate-spin mx-auto mt-6 text-blue-600" />}
      <Link href="/dashboard"><Button className="mt-8 bg-blue-600 hover:bg-blue-700">Go to dashboard <ChevronRight className="w-4 h-4 ml-1" /></Button></Link>
    </Card>
  )
}

function SuccessPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center p-4 hero-grid">
        <Suspense fallback={<Loader2 className="w-6 h-6 animate-spin text-blue-600" />}>
          <SuccessInner />
        </Suspense>
      </div>
    </div>
  )
}

export const dynamic = 'force-dynamic'

export default SuccessPage
