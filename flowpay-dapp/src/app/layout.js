import './globals.css'

export const metadata = {
  title: 'FlowPay DApp',
  description: 'Multi-chain pay-per-use digital services marketplace',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>
        {children}
      </body>
    </html>
  )
}
