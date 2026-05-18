'use client'
import Link from 'next/link'
import Navbar from '@/components/navbar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { XCircle } from 'lucide-react'

function CancelPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center p-4 hero-grid">
        <Card className="max-w-lg w-full p-10 rounded-2xl border border-slate-200 bg-white shadow-xl text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
            <XCircle className="w-10 h-10 text-slate-400" />
          </div>
          <h1 className="text-3xl font-bold mt-6">Checkout cancelled</h1>
          <p className="text-slate-600 mt-2">No charges were made. You can try again whenever you're ready.</p>
          <div className="mt-8 flex gap-3 justify-center">
            <Link href="/pricing"><Button className="bg-blue-600 hover:bg-blue-700">Back to pricing</Button></Link>
            <Link href="/dashboard"><Button variant="outline">Dashboard</Button></Link>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default CancelPage
