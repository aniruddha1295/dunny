import FlowToken from 0x7e60df042a9c0868
import FungibleToken from 0x9a0766d93b6608b7

pub contract PayPerUse {
    
    // Events
    pub event ServicePurchased(buyer: Address, serviceId: String, amount: UFix64)
    pub event ServiceAdded(serviceId: String, price: UFix64)
    
    // Service structure
    pub struct Service {
        pub let id: String
        pub let name: String
        pub let price: UFix64
        pub let category: String
        pub let description: String
        pub let provider: String
        
        init(
            id: String, 
            name: String, 
            price: UFix64, 
            category: String, 
            description: String,
            provider: String
        ) {
            self.id = id
            self.name = name
            self.price = price
            self.category = category
            self.description = description
            self.provider = provider
        }
    }
    
    // Purchase Receipt Resource
    pub resource PurchaseReceipt {
        pub let serviceId: String
        pub let purchaseDate: UFix64
        pub let expiryDate: UFix64
        pub let amount: UFix64
        pub let buyer: Address
        
        init(serviceId: String, amount: UFix64, buyer: Address, duration: UFix64) {
            self.serviceId = serviceId
            self.amount = amount
            self.buyer = buyer
            self.purchaseDate = getCurrentBlock().timestamp
            self.expiryDate = self.purchaseDate + duration
        }
        
        pub fun isActive(): Bool {
            return getCurrentBlock().timestamp < self.expiryDate
        }
    }
    
    // Purchase Collection Resource
    pub resource interface PurchaseCollectionPublic {
        pub fun getReceipts(): [&PurchaseReceipt]
        pub fun getActiveReceipts(): [&PurchaseReceipt]
    }
    
    pub resource PurchaseCollection: PurchaseCollectionPublic {
        pub var receipts: @{String: PurchaseReceipt}
        
        init() {
            self.receipts <- {}
        }
        
        pub fun addReceipt(receipt: @PurchaseReceipt) {
            let id = receipt.serviceId.concat("-").concat(receipt.purchaseDate.toString())
            self.receipts[id] <-! receipt
        }
        
        pub fun getReceipts(): [&PurchaseReceipt] {
            let receipts: [&PurchaseReceipt] = []
            for key in self.receipts.keys {
                receipts.append(&self.receipts[key] as &PurchaseReceipt?)!
            }
            return receipts
        }
        
        pub fun getActiveReceipts(): [&PurchaseReceipt] {
            let activeReceipts: [&PurchaseReceipt] = []
            for key in self.receipts.keys {
                let receipt = &self.receipts[key] as &PurchaseReceipt?
                if receipt!.isActive() {
                    activeReceipts.append(receipt!)
                }
            }
            return activeReceipts
        }
        
        destroy() {
            destroy self.receipts
        }
    }
    
    // Contract storage
    pub let services: {String: Service}
    pub let ServiceStoragePath: StoragePath
    pub let ServicePublicPath: PublicPath
    
    // Admin functions
    access(account) fun addService(service: Service) {
        self.services[service.id] = service
        emit ServiceAdded(serviceId: service.id, price: service.price)
    }
    
    // Public functions
    pub fun getService(id: String): Service? {
        return self.services[id]
    }
    
    pub fun getAllServices(): [Service] {
        return self.services.values
    }
    
    pub fun getServicesByCategory(category: String): [Service] {
        let categoryServices: [Service] = []
        for service in self.services.values {
            if service.category == category {
                categoryServices.append(service)
            }
        }
        return categoryServices
    }
    
    // Purchase function
    pub fun purchaseService(
        payment: @FlowToken.Vault, 
        serviceId: String, 
        buyer: Address
    ): @PurchaseReceipt {
        pre {
            self.services[serviceId] != nil: "Service does not exist"
        }
        
        let service = self.services[serviceId]!
        assert(payment.balance >= service.price, message: "Insufficient payment")
        
        // For demo purposes, we'll destroy the payment
        // In production, this would go to a treasury or service provider
        destroy payment
        
        // Create purchase receipt (30 days duration)
        let receipt <- create PurchaseReceipt(
            serviceId: serviceId,
            amount: service.price,
            buyer: buyer,
            duration: 2592000.0 // 30 days in seconds
        )
        
        emit ServicePurchased(buyer: buyer, serviceId: serviceId, amount: service.price)
        return <- receipt
    }
    
    // Create empty purchase collection
    pub fun createEmptyCollection(): @PurchaseCollection {
        return <- create PurchaseCollection()
    }
    
    init() {
        self.services = {}
        self.ServiceStoragePath = /storage/PayPerUsePurchases
        self.ServicePublicPath = /public/PayPerUsePurchases
        
        // Initialize with demo services
        self.addService(service: Service(
            id: "weather-api",
            name: "OpenWeather API",
            price: 0.01,
            category: "apis",
            description: "1,000 API calls - Real-time weather data worldwide",
            provider: "OpenWeatherMap"
        ))
        
        self.addService(service: Service(
            id: "crypto-api",
            name: "CoinGecko Pro API", 
            price: 0.025,
            category: "apis",
            description: "5,000 API calls - Live crypto prices & market data",
            provider: "CoinGecko"
        ))
        
        self.addService(service: Service(
            id: "netflix-action",
            name: "Action Movie Pack",
            price: 2.99,
            category: "movies", 
            description: "25 Premium Action Movies - 4K Streaming",
            provider: "StreamHub"
        ))
        
        self.addService(service: Service(
            id: "nordvpn-premium",
            name: "NordVPN Premium",
            price: 0.99,
            category: "ips",
            description: "Premium VPN - 60 countries, unlimited bandwidth", 
            provider: "NordVPN"
        ))
    }
}