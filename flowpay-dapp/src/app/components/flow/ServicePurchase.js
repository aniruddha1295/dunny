"use client"
import { useState, useEffect } from 'react'
import { ShoppingCart, CreditCard, Clock, Check, AlertCircle, ExternalLink, RefreshCw } from 'lucide-react'
import { FlowPayService } from '../../../lib/flow-config'

export default function ServicePurchase({ 
  service, 
  userBalance, 
  isWalletConnected, 
  userAddress,
  onPurchaseComplete,
  onBalanceUpdate // New prop for balance refresh
}) {
  const [purchasing, setPurchasing] = useState(false)
  const [purchaseStatus, setPurchaseStatus] = useState(null)
  const [refreshingBalance, setRefreshingBalance] = useState(false)
  const [estimatedGas, setEstimatedGas] = useState(null)

  const flowPayService = new FlowPayService()

  // Safe balance calculations
  const safeBalance = userBalance || 0
  const canAfford = safeBalance >= service.price
  const isAvailable = isWalletConnected && canAfford

  // Estimate gas fees on component mount
  useEffect(() => {
    const estimateGas = async () => {
      if (isWalletConnected && service) {
        try {
          const gasEstimate = await flowPayService.estimateGas(service.id, service.price)
          setEstimatedGas(gasEstimate)
        } catch (error) {
          console.warn('Could not estimate gas:', error)
        }
      }
    }
    
    estimateGas()
  }, [isWalletConnected, service])

  const handleRefreshBalance = async () => {
    if (!isWalletConnected || !onBalanceUpdate) return
    
    setRefreshingBalance(true)
    try {
      console.log('🔄 Manual balance refresh triggered...')
      await onBalanceUpdate()
    } catch (error) {
      console.error('Failed to refresh balance:', error)
    } finally {
      setRefreshingBalance(false)
    }
  }

  const handlePurchase = async () => {
    if (!isWalletConnected || !canAfford || purchasing) return

    setPurchasing(true)
    setPurchaseStatus({ 
      type: 'loading', 
      message: 'Initiating transaction on Flow blockchain...',
      step: 1,
      totalSteps: 3
    })

    try {
      console.log(`🛒 Starting purchase: ${service.name} for ${service.price} FLOW`)
      console.log(`📊 User balance: ${safeBalance} FLOW, Service cost: ${service.price} FLOW`)
      
      // Step 1: Validate transaction
      setPurchaseStatus({ 
        type: 'loading', 
        message: 'Validating transaction parameters...',
        step: 2,
        totalSteps: 3
      })

      // Validate user connection
      if (!userAddress) {
        throw new Error('Wallet not connected properly')
      }
      
      // Validate balance with safe calculation
      if (safeBalance < service.price) {
        throw new Error(`Insufficient balance. Need ${service.price} FLOW but have ${safeBalance} FLOW`)
      }

      // Step 2: Execute purchase transaction
      setPurchaseStatus({ 
        type: 'loading', 
        message: 'Processing transaction on Flow blockchain...',
        step: 3,
        totalSteps: 3
      })

      console.log('🚀 Calling FlowPayService.purchaseService...')

      // Call the service with proper parameter handling
      let result;
      try {
        // Use static method call with proper parameters
        result = await FlowPayService.purchaseService({
          serviceId: service.id,
          price: service.price,
          userAddress: userAddress,
          serviceName: service.name
        })
        console.log('📝 FlowPayService static response:', result)
      } catch (serviceError) {
        console.error('❌ FlowPayService static error:', serviceError)
        // Fallback to instance method if static fails
        try {
          console.log('🔄 Trying instance method fallback...')
          result = await flowPayService.purchaseService(
            service.id,
            service.price,
            userAddress
          )
          console.log('📝 FlowPayService instance response:', result)
        } catch (fallbackError) {
          console.error('❌ FlowPayService fallback error:', fallbackError)
          throw new Error(`Service error: ${serviceError.message || fallbackError.message || 'Unknown service error'}`)
        }
      }

      // Handle undefined or null result
      if (!result) {
        throw new Error('No response from Flow service. Please try again.')
      }

      // Check for explicit success with enhanced handling
      if (result.success === true || result.success === 'true' || result.transactionId) {
        console.log('✅ Transaction successful:', result.transactionId)
        
        setPurchaseStatus({ 
          type: 'success', 
          message: 'Purchase successful! Service activated 🎉',
          transactionId: result.transactionId,
          blockHeight: result.blockHeight
        })

        // Create enhanced purchase record
        const purchase = {
          ...service,
          purchaseId: `fp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          purchaseDate: new Date().toISOString(),
          transactionId: result.transactionId,
          blockHeight: result.blockHeight,
          status: 'active',
          accessKey: `flow_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
          purchasePrice: service.price,
          gasUsed: result.gasUsed || estimatedGas,
          network: 'flow-testnet'
        }

        console.log('✅ Purchase completed:', purchase)
        
        // 🔥 IMMEDIATE balance refresh - call parent component to update balance
        if (onBalanceUpdate) {
          console.log('🔄 Triggering immediate balance refresh...')
          try {
            await onBalanceUpdate()
          } catch (error) {
            console.warn('Balance refresh failed:', error)
          }
        }
        
        // 🔥 Complete the purchase (this will also update balance in parent)
        if (onPurchaseComplete) {
          onPurchaseComplete(purchase)
        }

        // 🔥 Additional balance refresh after slight delay (to ensure real balance from Flow)
        setTimeout(async () => {
          console.log('🔄 Triggering delayed balance refresh...')
          if (onBalanceUpdate) {
            try {
              await onBalanceUpdate()
            } catch (error) {
              console.warn('Delayed balance refresh failed:', error)
            }
          }
        }, 1000)

        // Clear status after 5 seconds (reduced for better UX)
        setTimeout(() => setPurchaseStatus(null), 5000)
        
      } else if (result.success === false) {
        // Handle explicit failure
        const errorMsg = result.error || result.message || 'Transaction failed'
        console.error('❌ Transaction failed:', errorMsg)
        throw new Error(errorMsg)
        
      } else {
        // Handle ambiguous result - log details but assume failure
        console.warn('⚠️ Ambiguous result from FlowPayService:', result)
        throw new Error('Transaction status unclear. Please check your wallet and try again.')
      }
      
    } catch (error) {
      console.error('❌ Purchase failed:', error)
      
      // Enhanced error handling with better user messages
      let errorMessage = 'Purchase failed'
      
      if (error.message.includes('insufficient funds') || error.message.includes('Insufficient balance')) {
        errorMessage = 'Insufficient funds for transaction and gas fees'
      } else if (error.message.includes('network') || error.message.includes('Network')) {
        errorMessage = 'Network error - please check your connection'
      } else if (error.message.includes('rejected') || error.message.includes('declined')) {
        errorMessage = 'Transaction was rejected by wallet'
      } else if (error.message.includes('timeout') || error.message.includes('Timeout')) {
        errorMessage = 'Transaction timeout - please try again'
      } else if (error.message.includes('Wallet not connected')) {
        errorMessage = 'Wallet connection lost - please reconnect'
      } else if (error.message.includes('Service error')) {
        errorMessage = error.message
      } else if (error.message.includes('No response')) {
        errorMessage = 'Service temporarily unavailable - please try again'
      } else {
        errorMessage = `Purchase failed: ${error.message}`
      }

      setPurchaseStatus({ 
        type: 'error', 
        message: errorMessage,
        canRetry: !error.message.includes('rejected') && !error.message.includes('declined')
      })
      
      // Clear error after 8 seconds
      setTimeout(() => setPurchaseStatus(null), 8000)
      
    } finally {
      setPurchasing(false)
    }
  }

  const getStatusIcon = () => {
    if (!purchaseStatus) return null
    
    switch (purchaseStatus.type) {
      case 'loading':
        return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
      case 'success':
        return <Check className="w-4 h-4 text-green-600" />
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-600" />
      default:
        return null
    }
  }

  const getButtonText = () => {
    if (purchasing) {
      if (purchaseStatus?.step && purchaseStatus?.totalSteps) {
        return `Step ${purchaseStatus.step}/${purchaseStatus.totalSteps}...`
      }
      return 'Processing Transaction...'
    }
    if (!isWalletConnected) return 'Connect Wallet First'
    if (!canAfford) return `Insufficient Balance (${safeBalance.toFixed(3)} FLOW)`
    
    const totalCost = estimatedGas ? service.price + estimatedGas : service.price
    return `Purchase for ${service.price} FLOW ${estimatedGas ? `(+${estimatedGas.toFixed(4)} gas)` : ''}`
  }

  const getButtonClass = () => {
    let baseClass = "w-full px-6 py-3 rounded-lg font-medium transition-all duration-200 "
    
    if (!isWalletConnected) {
      return baseClass + "bg-gray-400 text-white cursor-not-allowed"
    }
    if (!canAfford) {
      return baseClass + "bg-red-100 text-red-600 border border-red-200 cursor-not-allowed hover:bg-red-200"
    }
    if (purchasing) {
      return baseClass + "bg-blue-400 text-white cursor-not-allowed"
    }
    
    return baseClass + "bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 transform hover:scale-105 shadow-lg hover:shadow-xl"
  }

  const totalCost = estimatedGas ? service.price + estimatedGas : service.price

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
      {/* Service Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="text-3xl">{service.icon}</div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">{service.name}</h3>
            <p className="text-sm text-gray-600">{service.description}</p>
          </div>
        </div>
        
        {/* Service Status Badge */}
        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
          service.status === 'active' ? 'bg-green-100 text-green-800' :
          service.status === 'popular' ? 'bg-blue-100 text-blue-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {service.status || 'Available'}
        </div>
      </div>

      {/* Service Details */}
      <div className="space-y-3 mb-6">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Provider</span>
          <span className="font-medium">{service.provider}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Duration</span>
          <span className="font-medium flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            {service.duration}
          </span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Category</span>
          <span className="font-medium capitalize">{service.category || 'API'}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Rating</span>
          <span className="font-medium">⭐ {service.rating}/5 ({service.reviews || 0} reviews)</span>
        </div>

        {service.features && (
          <div className="flex items-start justify-between text-sm">
            <span className="text-gray-600">Features</span>
            <div className="text-right max-w-xs">
              <div className="flex flex-wrap gap-1 justify-end">
                {service.features.slice(0, 3).map((feature, index) => (
                  <span key={index} className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs">
                    {feature}
                  </span>
                ))}
                {service.features.length > 3 && (
                  <span className="text-gray-500 text-xs">+{service.features.length - 3} more</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pricing Section */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-4 mb-6 border border-blue-100">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Service Price</p>
            <p className="text-2xl font-bold text-blue-600">{service.price} FLOW</p>
            {estimatedGas && (
              <p className="text-xs text-gray-500">+ {estimatedGas.toFixed(4)} FLOW gas</p>
            )}
            <p className="text-xs text-gray-500">≈ ${(totalCost * 0.65).toFixed(4)} USD</p>
          </div>
          
          <div className="text-right">
            <div className="flex items-center space-x-2">
              <div>
                <p className="text-sm text-gray-600">Your Balance</p>
                <p className={`text-lg font-medium ${canAfford ? 'text-green-600' : 'text-red-600'}`}>
                  {safeBalance.toFixed(3)} FLOW
                </p>
                <p className={`text-xs ${canAfford ? 'text-green-600' : 'text-red-600'}`}>
                  {canAfford ? '✅ Sufficient Funds' : '❌ Insufficient Funds'}
                </p>
              </div>
              
              {onBalanceUpdate && (
                <button
                  onClick={handleRefreshBalance}
                  disabled={refreshingBalance}
                  className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                  title="Refresh balance"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshingBalance ? 'animate-spin' : ''}`} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Total Cost Breakdown */}
        {estimatedGas && (
          <div className="mt-3 pt-3 border-t border-blue-200">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Total Cost:</span>
              <span className="font-medium text-gray-900">
                {totalCost.toFixed(4)} FLOW
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Purchase Status */}
      {purchaseStatus && (
        <div className={`mb-4 p-4 rounded-lg border ${
          purchaseStatus.type === 'success' ? 'bg-green-50 border-green-200' :
          purchaseStatus.type === 'error' ? 'bg-red-50 border-red-200' :
          'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-center space-x-2 mb-2">
            {getStatusIcon()}
            <span className={`text-sm font-medium ${
              purchaseStatus.type === 'success' ? 'text-green-800' :
              purchaseStatus.type === 'error' ? 'text-red-800' :
              'text-blue-800'
            }`}>
              {purchaseStatus.message}
            </span>
          </div>

          {/* Progress bar for loading states */}
          {purchaseStatus.type === 'loading' && purchaseStatus.step && (
            <div className="mb-2">
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(purchaseStatus.step / purchaseStatus.totalSteps) * 100}%` }}
                ></div>
              </div>
            </div>
          )}
          
          {purchaseStatus.transactionId && (
            <div className="mt-2 space-y-1">
              <p className="text-xs text-gray-600">Transaction ID:</p>
              <p className="text-xs font-mono text-gray-800 break-all bg-white p-2 rounded border">
                {purchaseStatus.transactionId}
              </p>
              <div className="flex items-center space-x-4">
                <a 
                  href={`https://testnet.flowscan.org/transaction/${purchaseStatus.transactionId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:text-blue-800 underline flex items-center space-x-1"
                >
                  <span>View on FlowScan</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                {purchaseStatus.blockHeight && (
                  <span className="text-xs text-gray-500">
                    Block: {purchaseStatus.blockHeight}
                  </span>
                )}
              </div>
            </div>
          )}

          {purchaseStatus.type === 'error' && purchaseStatus.canRetry && (
            <button
              onClick={handlePurchase}
              className="mt-2 text-xs text-blue-600 hover:text-blue-800 underline"
            >
              Try Again
            </button>
          )}
        </div>
      )}

      {/* Purchase Button */}
      <button
        onClick={handlePurchase}
        disabled={!isAvailable || purchasing}
        className={getButtonClass()}
      >
        <div className="flex items-center justify-center space-x-2">
          {purchasing ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
          ) : (
            <CreditCard className="w-4 h-4" />
          )}
          <span>{getButtonText()}</span>
        </div>
      </button>

      {/* Help Text */}
      <div className="mt-3 text-center">
        <p className="text-xs text-gray-500">
          {!isWalletConnected ? 
            '🔌 Connect your Flow wallet to purchase services' :
            !canAfford ?
            '💰 Add more FLOW tokens to your wallet' :
            '🔒 Secure payment powered by Flow blockchain'
          }
        </p>
        
        {isWalletConnected && canAfford && (
          <p className="text-xs text-gray-400 mt-1">
            Transactions are processed on Flow testnet • Gas fees may apply
          </p>
        )}
      </div>
    </div>
  )
}
