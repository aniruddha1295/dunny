"use client"
import { useState, useEffect } from 'react'
import * as fcl from "@onflow/fcl"
import "../../../lib/flow-config" 
import { flowPayService } from "../../../lib/flow-config"

export default function FlowWallet({ onConnectionChange, onBalanceUpdate }) {
  const [user, setUser] = useState({ loggedIn: null })
  const [balance, setBalance] = useState('0.000')
  const [balanceLoading, setBalanceLoading] = useState(false)

  // ✅ FIX: Proper useEffect with dependencies
  useEffect(() => {
    fcl.currentUser.subscribe(setUser)
    
    return () => {
      // Cleanup subscription
    }
  }, []) // Empty dependency array - runs once on mount

  // ✅ FIX: Separate useEffect for balance with proper dependencies  
  useEffect(() => {
    const fetchBalance = async () => {
      if (user?.addr && user.loggedIn) {
        setBalanceLoading(true)
        try {
          const balance = await flowPayService.getBalance(user.addr)
          const formattedBalance = parseFloat(balance).toFixed(3)
          setBalance(formattedBalance)
          onBalanceUpdate?.(parseFloat(formattedBalance)) // Safe call with optional chaining
        } catch (error) {
          console.error('Error fetching balance:', error)
          setBalance('0.000')
          onBalanceUpdate?.(0)
        } finally {
          setBalanceLoading(false)
        }
      } else {
        setBalance('0.000')
        onBalanceUpdate?.(0)
      }
    }

    fetchBalance()
  }, [user?.addr, user?.loggedIn, onBalanceUpdate]) // ✅ Proper dependencies

  // ✅ FIX: Separate useEffect for connection change
  useEffect(() => {
    onConnectionChange?.(user.loggedIn, user?.addr)
  }, [user.loggedIn, user?.addr, onConnectionChange])

  const logIn = () => fcl.logIn()
  const logOut = () => fcl.unauthenticate()

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        🌊 Flow Wallet
      </h2>
      
      {user.loggedIn ? (
        <div className="space-y-4">
          {/* Connected State */}
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-green-800">Connected</span>
              <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded-full">
                ✅ Active
              </span>
            </div>
            <p className="text-xs text-green-700 font-mono break-all">
              {user?.addr}
            </p>
          </div>

          {/* Balance Display */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-blue-800">Balance</span>
              {balanceLoading && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              )}
            </div>
            <p className="text-2xl font-bold text-blue-900">
              {balance} FLOW
            </p>
            <p className="text-xs text-blue-600">
              ≈ ${(parseFloat(balance) * 0.65).toFixed(2)} USD
            </p>
          </div>

          {/* Disconnect Button */}
          <button
            onClick={logOut}
            className="w-full bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors font-medium"
          >
            Disconnect Wallet
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Not Connected State */}
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="text-center">
              <div className="text-4xl mb-2">🔗</div>
              <p className="text-sm text-gray-600 mb-3">
                Connect your Flow wallet to get started
              </p>
              <p className="text-xs text-gray-500">
                Supported wallets: Blocto, Lilico, FCL Dev Wallet
              </p>
            </div>
          </div>

          {/* Connect Button */}
          <button
            onClick={logIn}
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-4 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all font-medium"
          >
            Connect Flow Wallet
          </button>
        </div>
      )}

      {/* Network Info */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Network: Flow Testnet</span>
          <span>Status: {user.loggedIn ? '🟢 Online' : '🔴 Offline'}</span>
        </div>
      </div>
    </div>
  )
}
