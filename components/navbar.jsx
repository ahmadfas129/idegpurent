'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Menu, X, LogOut, LayoutDashboard, Shield } from 'lucide-react'

export default function Navbar() {
  const [user, setUser] = useState(null)
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const logo = process.env.NEXT_PUBLIC_LOGO_URL

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => setUser(d.user)).catch(() => {})
  }, [pathname])

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    router.push('/')
  }

  const links = [
    { href: '/marketplace', label: 'Marketplace' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/#features', label: 'Platform' },
    { href: '/#faq', label: 'FAQ' },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto px-4 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <img src={logo} alt="idleGPUrent" className="h-9 w-9 rounded-lg object-cover ring-1 ring-slate-200" />
          <span className="font-bold text-lg tracking-tight">idle<span className="gradient-text">GPU</span>rent</span>
        </Link>
        <nav className="hidden md:flex items-center gap-7">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-slate-600 hover:text-blue-600 transition">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link href="/admin"><Button variant="ghost" size="sm"><Shield className="w-4 h-4 mr-1.5" />Admin</Button></Link>
              )}
              <Link href="/dashboard"><Button variant="ghost" size="sm"><LayoutDashboard className="w-4 h-4 mr-1.5" />Dashboard</Button></Link>
              <Button onClick={logout} variant="outline" size="sm"><LogOut className="w-4 h-4 mr-1.5" />Logout</Button>
            </>
          ) : (
            <>
              <Link href="/login"><Button variant="ghost" size="sm">Login</Button></Link>
              <Link href="/signup"><Button size="sm" className="bg-blue-600 hover:bg-blue-700">Get Started</Button></Link>
            </>
          )}
        </div>
        <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <div className="px-4 py-4 space-y-3">
            {links.map(l => (
              <Link key={l.href} href={l.href} className="block text-sm font-medium" onClick={() => setOpen(false)}>{l.label}</Link>
            ))}
            <div className="pt-3 border-t flex gap-2">
              {user ? (
                <>
                  <Link href="/dashboard" className="flex-1"><Button variant="outline" className="w-full">Dashboard</Button></Link>
                  <Button onClick={logout} variant="outline" className="flex-1">Logout</Button>
                </>
              ) : (
                <>
                  <Link href="/login" className="flex-1"><Button variant="outline" className="w-full">Login</Button></Link>
                  <Link href="/signup" className="flex-1"><Button className="w-full bg-blue-600">Sign Up</Button></Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
