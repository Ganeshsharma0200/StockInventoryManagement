import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { Inter, Space_Grotesk } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space' })

export const metadata: Metadata = {
  title: 'VoiceBridge — Real-Time AI Translation Meetings',
  description: 'Host or join meetings with real-time AI voice translation. Only AI-translated voice is heard by others.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} antialiased`}>
        <ClerkProvider
          appearance={{
            variables: {
              colorPrimary: '#00d4ff',
              colorBackground: '#161a33',
              colorInputBackground: '#161a33',
              colorText: '#e4e6f0',
              colorTextSecondary: '#8e93a8',
              colorDanger: '#e24b4a',
              colorNeutral: '#e4e6f0',
            },
            elements: {
              userButtonPopoverCard: {
                backgroundColor: 'rgba(22, 26, 51, 0.97)',
                border: '1px solid rgba(60,73,78,0.2)',
                boxShadow: '0 16px 64px rgba(0,0,0,0.5)',
                color: '#fff',
              },
              userButtonPopoverActionButton: { color: '#fff' },
              userButtonPopoverActionButtonText: { color: '#fff' },
              userButtonPopoverActionButtonIcon: { color: '#8e93a8' },
              userPreviewMainIdentifier: { color: '#fff' },
              userPreviewSecondaryIdentifier: { color: '#8e93a8' },
              menuItem: { color: '#fff' },
              menuList: { backgroundColor: 'rgba(22, 26, 51, 0.97)' },
            },
          }}
        >
          {children}
        </ClerkProvider>
      </body>
    </html>
  )
}
