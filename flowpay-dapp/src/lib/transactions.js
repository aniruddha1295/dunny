// Flow transaction templates for PayPerUse DApp

export const PURCHASE_SERVICE_TRANSACTION = `
import FlowToken from 0x7e60df042a9c0868
import PayPerUse from 0xf8d6e0586b0a20c7

transaction(serviceId: String, amount: UFix64) {
    let paymentVault: @FlowToken.Vault
    let purchaseCollection: &PayPerUse.PurchaseCollection
    
    prepare(acct: AuthAccount) {
        // Withdraw tokens from the signer's stored vault
        self.paymentVault <- acct.borrow<&FlowToken.Vault>(from: /storage/flowTokenVault)!
            .withdraw(amount: amount) as! @FlowToken.Vault
        
        // Get reference to purchase collection or create new one
        if acct.borrow<&PayPerUse.PurchaseCollection>(from: PayPerUse.ServiceStoragePath) == nil {
            acct.save(<-PayPerUse.createEmptyCollection(), to: PayPerUse.ServiceStoragePath)
            acct.link<&PayPerUse.PurchaseCollection{PayPerUse.PurchaseCollectionPublic}>(
                PayPerUse.ServicePublicPath,
                target: PayPerUse.ServiceStoragePath
            )
        }
        
        self.purchaseCollection = acct.borrow<&PayPerUse.PurchaseCollection>(from: PayPerUse.ServiceStoragePath)!
    }
    
    execute {
        // Purchase the service
        let receipt <- PayPerUse.purchaseService(
            payment: <-self.paymentVault,
            serviceId: serviceId,
            buyer: self.purchaseCollection.owner!.address
        )
        
        // Store the receipt
        self.purchaseCollection.addReceipt(receipt: <-receipt)
    }
}
`

export const GET_BALANCE_SCRIPT = `
import FlowToken from 0x7e60df042a9c0868
import FungibleToken from 0x9a0766d93b6608b7

pub fun main(account: Address): UFix64 {
    let vaultRef = getAccount(account)
        .getCapability(/public/flowTokenBalance)
        .borrow<&FlowToken.Vault{FungibleToken.Balance}>()
        ?? panic("Could not borrow Balance reference to the Vault")

    return vaultRef.balance
}
`

export const GET_PURCHASES_SCRIPT = `
import PayPerUse from 0xf8d6e0586b0a20c7

pub fun main(account: Address): [PayPerUse.PurchaseReceipt] {
    let purchaseCollection = getAccount(account)
        .getCapability(PayPerUse.ServicePublicPath)
        .borrow<&PayPerUse.PurchaseCollection{PayPerUse.PurchaseCollectionPublic}>()
    
    if purchaseCollection == nil {
        return []
    }
    
    let receipts = purchaseCollection!.getActiveReceipts()
    let receiptData: [PayPerUse.PurchaseReceipt] = []
    
    for receipt in receipts {
        receiptData.append(PayPerUse.PurchaseReceipt(
            serviceId: receipt.serviceId,
            purchaseDate: receipt.purchaseDate,
            expiryDate: receipt.expiryDate,
            amount: receipt.amount,
            buyer: receipt.buyer
        ))
    }
    
    return receiptData
}
`

export const GET_ALL_SERVICES_SCRIPT = `
import PayPerUse from 0xf8d6e0586b0a20c7

pub fun main(): [PayPerUse.Service] {
    return PayPerUse.getAllServices()
}
`