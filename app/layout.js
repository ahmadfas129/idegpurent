import './globals.css'
import { Toaster } from 'sonner'

export const metadata = {
  title: 'idleGPUrent — Decentralized GPU Rental & AI Cloud Marketplace',
  description: 'Rent high-performance GPUs from a global decentralized marketplace. H100, A100, RTX 4090 and more — at up to 80% lower cost than traditional cloud.',
  icons: {
    icon: process.env.NEXT_PUBLIC_LOGO_URL,
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href={process.env.NEXT_PUBLIC_LOGO_URL} />
        <script dangerouslySetInnerHTML={{__html:'window.addEventListener("error",function(e){if(e.error instanceof DOMException&&e.error.name==="DataCloneError"&&e.message&&e.message.includes("PerformanceServerTiming")){e.stopImmediatePropagation();e.preventDefault()}},true);'}} />
      </head>
      <body className="bg-white text-slate-900 antialiased">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  )
}
