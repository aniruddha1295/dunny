'use client'
import { useState, useEffect } from 'react'
import * as fcl from '@onflow/fcl'

export default function TestPage() {
  const [user, setUser] = useState({ loggedIn: false, addr: '' })
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fcl.currentUser.subscribe(setUser)
  }, [])

  const authenticate = async () => {
    try {
      setIsLoading(true)
      await fcl.authenticate()
    } catch (error) {
      console.log('Authentication failed:', error)
      alert('Wallet connection failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    fcl.unauthenticate()
  }

  // Don't render until mounted (prevents hydration errors)
  if (!mounted) {
    return (
      <div className="min-h-screen bg-blue-100 p-8">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-center mb-6">
            🚀 Flow Test Page
          </h1>
          <div className="text-center">
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-blue-100 p-8">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-center mb-6">
          🚀 Flow Test Page
        </h1>
        
        {user.loggedIn ? (
          <div className="text-center">
            <p className="text-green-600 text-lg mb-2">✅ Wallet Connected Successfully!</p>
            <p className="text-sm mb-4 break-all bg-gray-100 p-2 rounded">
              Address: {user.addr}
            </p>
            <button 
              onClick={logout}
              className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600"
            >
              Disconnect Wallet
            </button>
            <div className="mt-4 p-3 bg-green-50 rounded border border-green-200">
              <p className="text-green-700 text-sm font-semibold">🎉 Success!</p>
              <p className="text-green-600 text-xs">Your Flow wallet is connected and ready for DApp development!</p>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-gray-600 mb-4">Ready to connect your Flow wallet</p>
            <button 
              onClick={authenticate}
              disabled={isLoading}
              className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400"
            >
              {isLoading ? 'Connecting...' : 'Connect Flow Wallet'}
            </button>
            <p className="text-xs text-gray-500 mt-4">
              Make sure you have a Flow wallet installed
            </p>
          </div>
        )}
      </div>
    </div>
  )
}