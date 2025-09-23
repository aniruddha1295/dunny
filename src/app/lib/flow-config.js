// flow-config.js - Flow blockchain configuration
import { config } from "@onflow/fcl"

// Configure FCL for Flow testnet
config({
  "accessNode.api": "https://rest-testnet.onflow.org", // Flow testnet access node
  "discovery.wallet": "https://fcl-discovery.onflow.org/testnet/authn", // Testnet wallet discovery
  "0x7e60df042a9c0868": "0x7e60df042a9c0868", // FlowToken address on testnet
  "0x9a0766d93b6608b7": "0x9a0766d93b6608b7", // FungibleToken address on testnet
})

// Export configuration
export const flowConfig = {
  network: "testnet",
  accessNode: "https://rest-testnet.onflow.org",
  walletDiscovery: "https://fcl-discovery.onflow.org/testnet/authn",
  contracts: {
    FlowToken: "0x7e60df042a9c0868",
    FungibleToken: "0x9a0766d93b6608b7"
  }
}

export default flowConfig