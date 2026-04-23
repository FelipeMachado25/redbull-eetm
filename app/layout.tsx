import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'EETM · Red Bull',
  description: 'Red Bull Event Engagement System',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className="bg-[#0A0A0F] text-[#FFFFFF]">{children}</body>
    </html>
  )
}
