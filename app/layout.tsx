import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Indian Food Ratings',
  description: 'Rate your favorite Indian food and discover community favorites',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gray-100 font-sans">
        {children}
      </body>
    </html>
  )
}

