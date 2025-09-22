'use client'
import { useEffect } from 'react'
import * as fcl from '@onflow/fcl'
import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  useEffect(() => {
    // Configure Flow
    fcl.config({
      'app.detail.title': 'ETHGlobal Pay Per Use DApp',
      'accessNode.api': 'https://rest-testnet.onflow.org',
      'discovery.wallet': 'https://fcl-discovery.onflow.org/testnet/authn',
      'flow.network': 'testnet'
    })
  }, [])

  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}