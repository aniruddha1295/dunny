"use client"
import { useState, useEffect } from 'react'
import * as fcl from '@onflow/fcl'
import { 
  ShoppingCart, 
  Wallet, 
  Monitor, 
  Film, 
  Globe, 
  Zap,
  User,
  CheckCircle,
  Clock,
  Star
} from 'lucide-react'

// Import your existing flow config
import flowConfig from './lib/flow-config'

export default function FlowPayDApp() {
  const [user, setUser] = useState({ loggedIn: false })
  const [cart, setCart] = useState([])
  const [purchases, setPurchases] = useState([])
  const [activeTab, setActiveTab] = useState('apis')
  const [loading, setLoading] = useState(false)
  const [balance, setBalance] = useState(0)

  // Enhanced service catalog with more realistic pricing
  const services = {
    apis: [
      { 
        id: 'weather-api', 
        name: 'OpenWeather API', 
        price: 0.01, 
        icon: '🌤️', 
        description: '1,000 API calls - Real-time weather data worldwide',
        duration: '30 days',
        provider: 'OpenWeatherMap',
        rating: 4.8
      },
      { 
        id: 'crypto-api', 
        name: 'CoinGecko Pro API', 
        price: 0.025, 
        icon: '₿', 
        description: '5,000 API calls - Live crypto prices & market data',
        duration: '30 days',
        provider: 'CoinGecko',
        rating: 4.9
      },
      { 
        id: 'news-api', 
        name: 'NewsAPI Premium', 
        price: 0.02, 
        icon: '📰', 
        description: '10,000 API calls - Global news from 80,000+ sources',
        duration: '30 days',
        provider: 'NewsAPI',
        rating: 4.7
      },
      { 
        id: 'maps-api', 
        name: 'Google Maps API', 
        price: 0.05, 
        icon: '🗺️', 
        description: '1,000 requests - Geocoding, routing & places',
        duration: '30 days',
        provider: 'Google',
        rating: 4.9
      }
    ],
    movies: [
      { 
        id: 'netflix-action', 
        name: 'Action Movie Pack', 
        price: 2.99, 
        icon: '🎬', 
        description: '25 Premium Action Movies - 4K Streaming',
        duration: '7 days',
        provider: 'StreamHub',
        rating: 4.6
      },
      { 
        id: 'disney-family', 
        name: 'Family Entertainment', 
        price: 3.99, 
        icon: '👨‍👩‍👧‍👦', 
        description: 'Disney+ Family Pack - Kids & Animation',
        duration: '14 days',
        provider: 'Disney+',
        rating: 4.8
      },
      { 
        id: 'hbo-series', 
        name: 'HBO Premium Series', 
        price: 4.99, 
        icon: '📺', 
        description: 'Complete HBO series collection access',
        duration: '30 days',
        provider: 'HBO Max',
        rating: 4.9
      },
      { 
        id: 'documentaries', 
        name: 'Nature Documentaries', 
        price: 1.99, 
        icon: '🌍', 
        description: '50+ 4K Nature & Science documentaries',
        duration: '21 days',
        provider: 'NatGeo',
        rating: 4.7
      }
    ],
    ips: [
      { 
        id: 'nordvpn-premium', 
        name: 'NordVPN Premium', 
        price: 0.99, 
        icon: '🛡️', 
        description: 'Premium VPN - 60 countries, unlimited bandwidth',
        duration: '30 days',
        provider: 'NordVPN',
        rating: 4.8
      },
      { 
        id: 'dedicated-gaming', 
        name: 'Gaming Dedicated IP', 
        price: 1.99, 
        icon: '🎮', 
        description: 'Low-latency dedicated IP for gaming',
        duration: '30 days',
        provider: 'GameVPN',
        rating: 4.6
      },
      { 
        id: 'business-proxy', 
        name: 'Business Proxy Pool', 
        price: 4.99, 
        icon: '🏢', 
        description: '1000 rotating proxies - Business grade',
        duration: '30 days',
        provider: 'ProxyMesh',
        rating: 4.7
      },
      { 
        id: 'tor-premium', 
        name: 'Premium Tor Access', 
        price: 0.49, 
        icon: '🔒', 
        description: 'Enhanced Tor network with faster speeds',
        duration: '7 days',
        provider: 'TorPlus',
        rating: 4.5
      }
    ]
  }

  // Initialize Flow configuration
  useEffect(() => {
    // Configure FCL using your existing config
    fcl.config({
      'app.detail.title': 'FlowPay - Pay Per Use Marketplace',
      'app.detail.icon': 'https://flowpay.vercel.app/logo.png',
      'accessNode.api': flowConfig.accessNode,
      'discovery.wallet': flowConfig.walletDiscovery,
      'flow.network': flowConfig.network
    })
    
    // Subscribe to authentication state
    fcl.currentUser.subscribe(setUser)
  }, [])

  // Simulate getting user balance
  useEffect(() => {
    if (user.loggedIn) {
      setBalance(10.0 + Math.random() * 20) // Demo balance between 10-30 FLOW
    }
  }, [user.loggedIn])

  // Connect Flow wallet
  const connectWallet = async () => {
    try {
      setLoading(true)
      await fcl.authenticate()
    } catch (error) {
      console.error('Wallet connection failed:', error)
      alert('Failed to connect wallet. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Disconnect wallet
  const disconnectWallet = () => {
    fcl.unauthenticate()
    setBalance(0)
    setCart([])
  }

  // Add service to cart
  const addToCart = (service) => {
    const cartItem = {
      ...service,
      cartId: Date.now() + Math.random(),
      category: activeTab
    }
    setCart(prev => [...prev, cartItem])
    
    // Show success message
    const toast = document.createElement('div')
    toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded shadow-lg z-50'
    toast.textContent = `✅ ${service.name} added to cart!`
    document.body.appendChild(toast)
    setTimeout(() => document.body.removeChild(toast), 3000)
  }

  // Remove from cart
  const removeFromCart = (cartId) => {
    setCart(prev => prev.filter(item => item.cartId !== cartId))
  }

  // Purchase service
  const purchaseService = async (service) => {
    try {
      setLoading(true)
      
      // Check balance
      if (balance < service.price) {
        alert('❌ Insufficient FLOW balance!')
        return
      }
      
      // Simulate blockchain transaction
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Deduct from balance
      setBalance(prev => prev - service.price)
      
      // Add to purchases
      const purchase = {
        ...service,
        purchaseId: Date.now() + Math.random(),
        purchaseDate: new Date().toISOString(),
        expiryDate: new Date(Date.now() + (30 * 24 * 60 * 60 * 1000)).toISOString(), // 30 days
        status: 'active',
        transactionId: `0x${Math.random().toString(16).substring(2, 18)}`
      }
      
      setPurchases(prev => [...prev, purchase])
      
      // Success notification
      alert(`🎉 Successfully purchased ${service.name} for ${service.price} FLOW!`)
      
    } catch (error) {
      console.error('Purchase failed:', error)
      alert('❌ Purchase failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Checkout all items in cart
  const checkout = async () => {
    if (cart.length === 0) return
    
    const totalCost = cart.reduce((sum, item) => sum + item.price, 0)
    
    if (balance < totalCost) {
      alert(`❌ Insufficient balance! Need ${totalCost.toFixed(2)} FLOW, but you have ${balance.toFixed(2)} FLOW`)
      return
    }
    
    setLoading(true)
    
    for (const item of cart) {
      await purchaseService(item)
      await new Promise(resolve => setTimeout(resolve, 1000)) // Delay between purchases
    }
    
    setCart([])
    setLoading(false)
  }

  // Star rating component
  const StarRating = ({ rating }) => (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map(star => (
        <Star 
          key={star} 
          className={`w-3 h-3 ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
        />
      ))}
      <span className="text-xs text-gray-500 ml-1">{rating}</span>
    </div>
  )

  // Service card component
  const ServiceCard = ({ service }) => (
    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-all duration-300 border border-gray-100">
      <div className="flex items-start justify-between mb-4">
        <div className="text-4xl">{service.icon}</div>
        <div className="text-right">
          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full capitalize font-medium">
            {activeTab}
          </span>
          <div className="mt-1">
            <StarRating rating={service.rating} />
          </div>
        </div>
      </div>
      
      <h3 className="text-xl font-bold text-gray-900 mb-2">{service.name}</h3>
      <p className="text-gray-600 text-sm mb-3 leading-relaxed">{service.description}</p>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center text-xs text-gray-500">
          <Clock className="w-3 h-3 mr-1" />
          Duration: {service.duration}
        </div>
        <div className="text-xs text-gray-500">
          Provider: {service.provider}
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div>
          <span className="text-2xl font-bold text-green-600">
            {service.price} FLOW
          </span>
          <div className="text-xs text-gray-400">
            ≈ ${(service.price * 0.65).toFixed(2)} USD
          </div>
        </div>
        <button
          onClick={() => addToCart(service)}
          disabled={!user.loggedIn || loading}
          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium"
        >
          Add to Cart
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                🌊 FlowPay
              </h1>
              <span className="text-sm text-gray-500 hidden md:block">Pay-Per-Use Digital Marketplace</span>
            </div>
            
            <div className="flex items-center space-x-4">
              {user.loggedIn ? (
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium text-green-600">Connected</span>
                    </div>
                    <div className="text-xs text-gray-500 font-mono">
                      {user.addr?.slice(0, 8)}...{user.addr?.slice(-4)}
                    </div>
                    <div className="text-lg font-bold text-blue-600">
                      {balance.toFixed(2)} FLOW
                    </div>
                  </div>
                  
                  <div className="relative">
                    <ShoppingCart className="w-6 h-6 text-gray-600" />
                    {cart.length > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                        {cart.length}
                      </span>
                    )}
                  </div>
                  
                  <button
                    onClick={disconnectWallet}
                    className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <button
                  onClick={connectWallet}
                  disabled={loading}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 transition-all duration-200 font-medium shadow-lg"
                >
                  {loading ? 'Connecting...' : 'Connect Flow Wallet'}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white/80 backdrop-blur-sm border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-8">
            {[
              { id: 'apis', name: 'API Services', icon: Globe, count: services.apis.length },
              { id: 'movies', name: 'Movies & Series', icon: Film, count: services.movies.length },
              { id: 'ips', name: 'IP Services', icon: Zap, count: services.ips.length }
            ].map(tab => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 border-b-2 transition-all duration-200 ${
                    activeTab === tab.id 
                      ? 'border-blue-500 text-blue-600' 
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 capitalize">
              {activeTab.replace('ips', 'IP Services')} Marketplace
            </h2>
            <p className="text-gray-600 mt-1">
              Premium digital services with instant access and transparent pricing
            </p>
          </div>
          
          {cart.length > 0 && (
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600 mb-1">
                {cart.reduce((sum, item) => sum + item.price, 0).toFixed(2)} FLOW
              </div>
              <button
                onClick={checkout}
                disabled={loading || !user.loggedIn}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 disabled:opacity-50 transition-all duration-200 font-medium shadow-lg"
              >
                {loading ? 'Processing...' : `Checkout ${cart.length} item${cart.length > 1 ? 's' : ''}`}
              </button>
            </div>
          )}
        </div>

        {/* Connection Notice */}
        {!user.loggedIn && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-6 mb-8">
            <div className="flex items-center space-x-3">
              <Wallet className="w-6 h-6 text-yellow-600" />
              <div>
                <p className="text-yellow-800 font-medium">Connect your Flow wallet to get started</p>
                <p className="text-yellow-700 text-sm mt-1">
                  Access premium digital services with secure blockchain payments
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
          {services[activeTab].map(service => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>

        {/* Shopping Cart */}
        {cart.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Shopping Cart</h3>
              <span className="text-sm text-gray-500">{cart.length} item{cart.length > 1 ? 's' : ''}</span>
            </div>
            
            <div className="space-y-4">
              {cart.map(item => (
                <div key={item.cartId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <span className="text-2xl">{item.icon}</span>
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-500 capitalize">{item.category} • {item.duration}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="font-bold text-green-600">{item.price} FLOW</span>
                    <button
                      onClick={() => removeFromCart(item.cartId)}
                      className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex justify-between text-xl font-bold">
                <span>Total:</span>
                <span className="text-green-600">
                  {cart.reduce((sum, item) => sum + item.price, 0).toFixed(2)} FLOW
                </span>
              </div>
              <p className="text-sm text-gray-500 text-right mt-1">
                ≈ ${(cart.reduce((sum, item) => sum + item.price, 0) * 0.65).toFixed(2)} USD
              </p>
            </div>
          </div>
        )}

        {/* Purchase History */}
        {purchases.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Your Digital Assets</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {purchases.slice(-6).map(purchase => (
                <div key={purchase.purchaseId} className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <span className="text-2xl">{purchase.icon}</span>
                      <div>
                        <p className="font-medium text-gray-900">{purchase.name}</p>
                        <p className="text-sm text-gray-600">{purchase.provider}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Purchased: {new Date(purchase.purchaseDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-400 font-mono">
                          {purchase.transactionId}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{purchase.price} FLOW</p>
                      <p className="text-xs text-green-500 flex items-center">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Active
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 text-center shadow-2xl">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-700 font-medium">Processing your request...</p>
            <p className="text-sm text-gray-500 mt-1">Please wait while we process your transaction</p>
          </div>
        </div>
      )}
    </div>
  )
}