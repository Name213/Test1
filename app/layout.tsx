import type { Metadata } from 'next'
import { Noto_Sans_Thai } from 'next/font/google'
import './globals.css'

const noto = Noto_Sans_Thai({ subsets: ['thai', 'latin'], weight: ['400', '500', '600', '700'] })

export const metadata: Metadata = {
  title: 'ระบบรับสมัครพนักงาน',
  description: 'ระบบรับสมัครพนักงานออนไลน์',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="th" className="bg-background">
      <body className={noto.className}>{children}</body>
    </html>
  )
}
