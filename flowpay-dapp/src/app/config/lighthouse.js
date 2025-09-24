import { Lighthouse } from '@lighthouse-web3/sdk'

export class LighthouseStorageService {
  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_LIGHTHOUSE_API_KEY
    this.lighthouse = new Lighthouse(this.apiKey)
  }

  async uploadFile(file, serviceId) {
    try {
      const uploadResponse = await this.lighthouse.upload(file, this.apiKey)
      return {
        success: true,
        cid: uploadResponse.Hash,
        size: uploadResponse.Size,
        url: `https://gateway.lighthouse.storage/ipfs/${uploadResponse.Hash}`
      }
    } catch (error) {
      throw new Error(`Upload failed: ${error.message}`)
    }
  }

  async retrieveFile(cid) {
    return `https://gateway.lighthouse.storage/ipfs/${cid}`
  }
}

export const lighthouseStorage = new LighthouseStorageService()
