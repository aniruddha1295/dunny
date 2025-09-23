// FlowWallet.js - Flow wallet connection component
"use client"
import { useState, useEffect } from 'react'
import * as fcl from "@onflow/fcl"
import "../lib/flow-config" // Import Flow configuration

export default function FlowWallet() {
  const [user, setUser] = useState({ loggedIn: null })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fcl.currentUser.subscribe(setUser)
  }, [])

  const authenticate = async () => {
    setLoading(true)
    try {
      await fcl.authenticate()
    } catch (error) {
      console.error("Authentication error:", error)
    } finally {
      setLoading(false)
    }
  }

  const unauthenticate = () => {
    fcl.unauthenticate()
  }

  if (user.loggedIn) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-800 font-medium">Connected to Flow</p>
            <p className="text-green-600 text-sm">Address: {user.addr}</p>
          </div>
          <button
            onClick={unauthenticate}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
          >
            Disconnect
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <div className="text-center">
        <p className="text-blue-800 mb-4">Connect your Flow wallet to use services</p>
        <button
          onClick={authenticate}
          disabled={loading}
          className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition-colors disabled:opacity-50"
        >
          {loading ? "Connecting..." : "Connect Flow Wallet"}
        </button>
      </div>
    </div>
  )
}