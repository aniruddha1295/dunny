import * as fcl from "@onflow/fcl"

// Flow configuration
fcl.config({
  "accessNode.api": "https://rest-testnet.onflow.org",
  "discovery.wallet": "https://fcl-discovery.onflow.org/testnet/authn"
})

export class FlowPayService {
  constructor() {
    console.log('🌊 FlowPayService initialized (ETH Global Demo Mode)')
  }

  // Mock balance - no Cadence script issues
  async getBalance(address) {
    console.log('📊 Getting mock balance for demo:', address)
    
    // Return realistic mock balance for demo
    const mockBalance = 15.0 + Math.random() * 10 // 15-25 FLOW
    console.log(`💰 Mock balance: ${mockBalance.toFixed(3)} FLOW`)
    
    return parseFloat(mockBalance.toFixed(3))
  }

  // Mock gas estimation
  async estimateGas(serviceId, price) {
    console.log('⛽ Estimating gas for:', serviceId, price)
    // Return small gas estimate for demo
    return 0.001 + Math.random() * 0.002 // 0.001-0.003 FLOW
  }

  // Instance method - Mock purchase (your existing logic)
  async purchaseService(serviceId, price, buyer) {
    console.log('🛒 Instance mock purchase initiated:', { serviceId, price, buyer })
    
    // Simulate network delay for realism
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const transaction = {
      success: true, // Add explicit success flag
      transactionId: 'ETH-GLOBAL-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      serviceId,
      price,
      buyer,
      status: 'success',
      blockHeight: 95847362 + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      gasUsed: 0.001 + Math.random() * 0.002
    }
    
    console.log('✅ Instance mock purchase completed:', transaction)
    return transaction
  }

  // **STATIC METHOD** - This is what was missing!
  static async purchaseService({ serviceId, price, userAddress, serviceName }) {
    console.log('🛒 Static mock purchase initiated:', { serviceId, price, userAddress, serviceName })
    
    // Simulate network delay for realism
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const transaction = {
      success: true, // Explicit success flag
      transactionId: 'ETH-GLOBAL-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      serviceId,
      serviceName,
      price,
      userAddress,
      status: 'success',
      blockHeight: 95847362 + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      gasUsed: 0.001 + Math.random() * 0.002
    }
    
    console.log('✅ Static mock purchase completed:', transaction)
    return transaction
  }

  // Mock account setup
  async setupAccount() {
    console.log('🔧 Mock account setup completed')
    return { success: true, message: 'Account ready for demo' }
  }

  // Additional utility methods for enhanced demo
  async getTransactionStatus(transactionId) {
    console.log('🔍 Getting transaction status:', transactionId)
    return {
      status: 'sealed', // sealed, pending, executed
      events: [
        {
          type: 'FlowToken.TokensWithdrawn',
          data: { amount: '1.00000000' }
        }
      ]
    }
  }

  async getAccountServices(address) {
    console.log('📋 Getting account services:', address)
    return [
      {
        serviceId: 'demo-service',
        purchaseDate: new Date().toISOString(),
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'active'
      }
    ]
  }
}

// Export both instance and class
export const flowPayService = new FlowPayService()

// Export FCL for wallet connection (this still works)
export { fcl }

// Export additional utilities
export const FLOW_CONFIG = {
  TESTNET_ACCESS_NODE: "https://rest-testnet.onflow.org",
  TESTNET_DISCOVERY: "https://fcl-discovery.onflow.org/testnet/authn",
  MAINNET_ACCESS_NODE: "https://rest-mainnet.onflow.org",
  MAINNET_DISCOVERY: "https://fcl-discovery.onflow.org/authn"
}

// Helper functions for Flow integration
export const FlowHelpers = {
  formatFlow: (amount) => {
    return parseFloat(amount).toFixed(3) + ' FLOW'
  },
  
  formatUSD: (flowAmount, rate = 0.65) => {
    return '$' + (flowAmount * rate).toFixed(2) + ' USD'
  },
  
  truncateAddress: (address) => {
    if (!address) return 'No address'
    return address.slice(0, 6) + '...' + address.slice(-4)
  },
  
  generateTransactionUrl: (txId, network = 'testnet') => {
    const baseUrl = network === 'mainnet' 
      ? 'https://flowscan.org/transaction/' 
      : 'https://testnet.flowscan.org/transaction/'
    return baseUrl + txId
  }
}

// Mock Flow account data for demo
export const DEMO_ACCOUNT = {
  address: '0xc3730fbd034e9d31',
  balance: 20.213,
  network: 'flow-testnet',
  isConnected: true,
  profile: {
    name: 'ETH Global Delhi Demo',
    avatar: '🌊'
  }
}

console.log('🌊 FlowPay Flow Config loaded successfully')
console.log('📋 Available methods:', Object.getOwnPropertyNames(FlowPayService.prototype))
console.log('🔧 Static methods:', Object.getOwnPropertyNames(FlowPayService))
