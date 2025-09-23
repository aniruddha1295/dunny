// PayPerUse.js - Flow Smart Contract Integration
import * as fcl from "@onflow/fcl"
import * as t from "@onflow/types"

// Smart Contract Code (Cadence)
export const PayPerUseContract = `
import FungibleToken from 0x9a0766d93b6608b7
import FlowToken from 0x7e60df042a9c0868

pub contract PayPerUse {
    
    // Events
    pub event ServiceUsed(serviceId: String, user: Address, cost: UFix64, timestamp: UFix64)
    pub event PaymentProcessed(user: Address, amount: UFix64, serviceId: String)
    pub event ServiceRegistered(serviceId: String, name: String, costPerUse: UFix64)
    
    // Service structure
    pub struct Service {
        pub let id: String
        pub let name: String
        pub let description: String
        pub let costPerUse: UFix64
        pub let category: String
        pub var totalUsage: UInt64
        pub var totalRevenue: UFix64
        
        init(id: String, name: String, description: String, costPerUse: UFix64, category: String) {
            self.id = id
            self.name = name
            self.description = description
            self.costPerUse = costPerUse
            self.category = category
            self.totalUsage = 0
            self.totalRevenue = 0.0
        }
        
        pub fun incrementUsage(amount: UFix64) {
            self.totalUsage = self.totalUsage + 1
            self.totalRevenue = self.totalRevenue + amount
        }
    }
    
    // Usage record structure
    pub struct UsageRecord {
        pub let serviceId: String
        pub let user: Address
        pub let cost: UFix64
        pub let timestamp: UFix64
        pub let transactionId: String?
        
        init(serviceId: String, user: Address, cost: UFix64, transactionId: String?) {
            self.serviceId = serviceId
            self.user = user
            self.cost = cost
            self.timestamp = getCurrentBlock().timestamp
            self.transactionId = transactionId
        }
    }
    
    // Storage paths
    pub let AdminStoragePath: StoragePath
    
    // Contract state
    access(self) var services: {String: Service}
    access(self) var userUsageHistory: {Address: [UsageRecord]}
    access(self) var totalContractRevenue: UFix64
    
    // Admin resource
    pub resource Admin {
        pub fun registerService(id: String, name: String, description: String, costPerUse: UFix64, category: String) {
            let service = Service(id: id, name: name, description: description, costPerUse: costPerUse, category: category)
            PayPerUse.services[id] = service
            
            emit ServiceRegistered(serviceId: id, name: name, costPerUse: costPerUse)
        }
        
        pub fun updateServiceCost(serviceId: String, newCost: UFix64) {
            if let service = PayPerUse.services[serviceId] {
                let updatedService = Service(
                    id: service.id,
                    name: service.name, 
                    description: service.description,
                    costPerUse: newCost,
                    category: service.category
                )
                PayPerUse.services[serviceId] = updatedService
            }
        }
    }
    
    // Public functions
    pub fun useService(serviceId: String, payment: @FlowToken.Vault, userAddress: Address): @FlowToken.Vault {
        pre {
            self.services.containsKey(serviceId): "Service not found"
        }
        
        let service = self.services[serviceId]!
        let cost = service.costPerUse
        
        // Check payment amount
        if payment.balance < cost {
            panic("Insufficient payment. Required: ".concat(cost.toString()).concat(", Provided: ").concat(payment.balance.toString()))
        }
        
        // Extract exact payment
        let exactPayment <- payment.withdraw(amount: cost)
        
        // Process payment
        self.totalContractRevenue = self.totalContractRevenue + cost
        destroy exactPayment
        
        // Record usage
        let usageRecord = UsageRecord(
            serviceId: serviceId,
            user: userAddress,
            cost: cost,
            transactionId: nil
        )
        
        if self.userUsageHistory[userAddress] == nil {
            self.userUsageHistory[userAddress] = []
        }
        self.userUsageHistory[userAddress]!.append(usageRecord)
        
        // Update service stats
        self.services[serviceId]!.incrementUsage(amount: cost)
        
        // Emit events
        emit ServiceUsed(serviceId: serviceId, user: userAddress, cost: cost, timestamp: getCurrentBlock().timestamp)
        emit PaymentProcessed(user: userAddress, amount: cost, serviceId: serviceId)
        
        return <- payment
    }
    
    // View functions
    pub fun getService(serviceId: String): Service? {
        return self.services[serviceId]
    }
    
    pub fun getAllServices(): {String: Service} {
        return self.services
    }
    
    pub fun getUserUsageHistory(userAddress: Address): [UsageRecord] {
        return self.userUsageHistory[userAddress] ?? []
    }
    
    pub fun getTotalRevenue(): UFix64 {
        return self.totalContractRevenue
    }
    
    pub fun getServicesByCategory(category: String): [Service] {
        var categoryServices: [Service] = []
        for service in self.services.values {
            if service.category == category {
                categoryServices.append(service)
            }
        }
        return categoryServices
    }
    
    init() {
        // Initialize paths
        self.AdminStoragePath = /storage/PayPerUseAdmin
        
        // Initialize state
        self.services = {}
        self.userUsageHistory = {}
        self.totalContractRevenue = 0.0
        
        // Create admin resource
        let admin <- create Admin()
        self.account.save(<-admin, to: self.AdminStoragePath)
        
        // Initialize default services
        self.initializeDefaultServices()
    }
    
    access(self) fun initializeDefaultServices() {
        let adminRef = self.account.borrow<&Admin>(from: self.AdminStoragePath)!
        
        // API Services
        adminRef.registerService(
            id: "api-call",
            name: "API Call Service", 
            description: "External API data fetching",
            costPerUse: 0.001,
            category: "api"
        )
        
        // Storage Services  
        adminRef.registerService(
            id: "storage-gb",
            name: "Cloud Storage",
            description: "Decentralized file storage per GB",
            costPerUse: 0.01,
            category: "storage"
        )
        
        // Compute Services
        adminRef.registerService(
            id: "compute-hour",
            name: "Compute Processing",
            description: "CPU/GPU processing per hour", 
            costPerUse: 0.1,
            category: "compute"
        )
        
        // AI Services
        adminRef.registerService(
            id: "ai-inference",
            name: "AI Model Inference",
            description: "Machine learning model execution",
            costPerUse: 0.05,
            category: "ai"
        )
    }
}
`;

// Contract Deployment Transaction
export const deployContract = () => {
    return fcl.transaction(`
        transaction(code: String) {
            prepare(signer: AuthAccount) {
                signer.contracts.add(name: "PayPerUse", code: code.utf8)
            }
        }
    `);
}

// Service Usage Transaction
export const useServiceTransaction = (contractAddress) => {
    return fcl.transaction(`
        import PayPerUse from 0x${contractAddress}
        import FlowToken from 0x7e60df042a9c0868
        
        transaction(serviceId: String, amount: UFix64) {
            prepare(signer: AuthAccount) {
                let vault = signer.borrow<&FlowToken.Vault>(from: /storage/flowTokenVault)
                    ?? panic("Could not borrow FlowToken.Vault")
                
                let payment <- vault.withdraw(amount: amount)
                let change <- PayPerUse.useService(serviceId: serviceId, payment: <-payment, userAddress: signer.address)
                
                vault.deposit(from: <-change)
            }
        }
    `);
}

// Get All Services Script
export const getAllServicesScript = (contractAddress) => {
    return fcl.script(`
        import PayPerUse from 0x${contractAddress}
        
        pub fun main(): {String: PayPerUse.Service} {
            return PayPerUse.getAllServices()
        }
    `);
}

// Get User Usage History Script
export const getUserUsageScript = (contractAddress) => {
    return fcl.script(`
        import PayPerUse from 0x${contractAddress}
        
        pub fun main(userAddress: Address): [PayPerUse.UsageRecord] {
            return PayPerUse.getUserUsageHistory(userAddress: userAddress)
        }
    `);
}

// Contract Service Functions
export class PayPerUseService {
    constructor(contractAddress) {
        this.contractAddress = contractAddress;
    }
    
    // Deploy the contract
    async deployContract(signer) {
        try {
            const deployTx = await fcl.send([
                deployContract(),
                fcl.args([
                    fcl.arg(PayPerUseContract, t.String)
                ]),
                fcl.proposer(signer),
                fcl.authorizations([signer]),
                fcl.payer(signer),
                fcl.limit(1000)
            ]);
            
            const result = await fcl.tx(deployTx).onceSealed();
            return result;
        } catch (error) {
            console.error("Contract deployment error:", error);
            throw error;
        }
    }
    
    // Use a service
    async useService(serviceId, amount, signer) {
        try {
            const useTx = await fcl.send([
                useServiceTransaction(this.contractAddress),
                fcl.args([
                    fcl.arg(serviceId, t.String),
                    fcl.arg(amount.toFixed(8), t.UFix64)
                ]),
                fcl.proposer(signer),
                fcl.authorizations([signer]),
                fcl.payer(signer),
                fcl.limit(1000)
            ]);
            
            const result = await fcl.tx(useTx).onceSealed();
            return result;
        } catch (error) {
            console.error("Service usage error:", error);
            throw error;
        }
    }
    
    // Get all services
    async getAllServices() {
        try {
            const services = await fcl.send([
                getAllServicesScript(this.contractAddress)
            ]).then(fcl.decode);
            
            return services;
        } catch (error) {
            console.error("Get services error:", error);
            throw error;
        }
    }
    
    // Get user usage history
    async getUserUsage(userAddress) {
        try {
            const usage = await fcl.send([
                getUserUsageScript(this.contractAddress),
                fcl.args([
                    fcl.arg(userAddress, t.Address)
                ])
            ]).then(fcl.decode);
            
            return usage;
        } catch (error) {
            console.error("Get usage error:", error);
            throw error;
        }
    }
}

// Export default instance
export default PayPerUseService; 