import Link from 'next/link'

export default function Footer() {
  const logo = process.env.NEXT_PUBLIC_LOGO_URL
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <img src={logo} alt="idleGPUrent" className="h-9 w-9 rounded-lg object-cover ring-1 ring-slate-200" />
              <span className="font-bold text-lg">idle<span className="gradient-text">GPU</span>rent</span>
            </Link>
            <p className="mt-4 text-sm text-slate-600 max-w-sm">Decentralized GPU rental marketplace. Rent H100s, A100s and RTX 4090s on-demand at up to 80% less than hyperscalers.</p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Product</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/marketplace" className="hover:text-blue-600">Marketplace</Link></li>
              <li><Link href="/pricing" className="hover:text-blue-600">Pricing</Link></li>
              <li><Link href="/dashboard" className="hover:text-blue-600">Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Resources</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><a className="hover:text-blue-600">Documentation</a></li>
              <li><a className="hover:text-blue-600">API Reference</a></li>
              <li><a className="hover:text-blue-600">Status</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-3">Company</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><a className="hover:text-blue-600">About</a></li>
              <li><a className="hover:text-blue-600">Blog</a></li>
              <li><a className="hover:text-blue-600">Contact</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-500">© 2025 idleGPUrent. All rights reserved.</p>
          <p className="text-xs text-slate-500">Decentralized AI compute infrastructure</p>
        </div>
      </div>
    </footer>
  )
}
