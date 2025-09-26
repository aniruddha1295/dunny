git init"use client"
import { useState } from 'react'
import { Play, Code, ExternalLink } from 'lucide-react'

export default function APIDemo({ service }) {
  const [showDemo, setShowDemo] = useState(false)
  const [loading, setLoading] = useState(false)
  const [demoData, setDemoData] = useState(null)

  const runAPIDemo = async () => {
    setLoading(true)
    
    // Simulate API calls for different services
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const demos = {
      'weather-api': {
        endpoint: 'GET /weather/current',
        response: {
          location: 'New York, NY',
          temperature: '72°F',
          condition: 'Sunny',
          humidity: '45%',
          wind: '5 mph NE'
        }
      },
      'crypto-api': {
        endpoint: 'GET /coins/bitcoin',
        response: {
          id: 'bitcoin',
          symbol: 'BTC',
          current_price: 43250.00,
          price_change_24h: 1250.50,
          market_cap: 847000000000
        }
      },
      'news-api': {
        endpoint: 'GET /top-headlines',
        response: {
          totalResults: 38,
          articles: [
            {
              title: 'Breaking: Major Tech Breakthrough Announced',
              source: 'TechNews',
              publishedAt: '2025-01-15T14:30:00Z'
            }
          ]
        }
      }
    }
    
    setDemoData(demos[service.id] || { endpoint: 'API Demo', response: { message: 'Sample data' } })
    setLoading(false)
  }

  if (!showDemo) {
    return (
      <button
        onClick={() => setShowDemo(true)}
        className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 text-sm"
      >
        <Play className="w-4 h-4" />
        <span>Try API Demo</span>
      </button>
    )
  }

  return (
    <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-medium text-gray-900">API Demo</h4>
        <button
          onClick={() => setShowDemo(false)}
          className="text-gray-400 hover:text-gray-600"
        >
          ×
        </button>
      </div>
      
      {!demoData ? (
        <div className="text-center">
          <button
            onClick={runAPIDemo}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="loading-spinner w-4 h-4"></div>
                <span>Loading...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Play className="w-4 h-4" />
                <span>Run API Call</span>
              </div>
            )}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Code className="w-4 h-4 text-green-600" />
            <span className="text-sm font-mono text-green-600">{demoData.endpoint}</span>
          </div>
          
          <pre className="bg-gray-900 text-green-400 p-3 rounded text-xs overflow-x-auto">
{JSON.stringify(demoData.response, null, 2)}
          </pre>
          
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">✅ API call successful</span>
            <button className="text-blue-600 hover:text-blue-800 text-xs flex items-center space-x-1">
              <ExternalLink className="w-3 h-3" />
              <span>View Docs</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}