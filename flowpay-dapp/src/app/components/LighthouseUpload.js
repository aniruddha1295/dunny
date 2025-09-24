"use client"
import { useState, useCallback } from 'react'
import { lighthouseStorage } from '../../integrations/lighthouse/storage'

export default function LighthouseUpload({ serviceId, onUploadComplete, isUploading, maxFileSize }) {
  const [dragActive, setDragActive] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [useEncryption, setUseEncryption] = useState(false)

  // Enhanced file handler with your existing functionality preserved
  const handleFile = useCallback(async (file) => {
    if (maxFileSize && file.size > maxFileSize) {
      alert(`File too large! Maximum size: ${formatFileSize(maxFileSize)}`)
      return
    }

    setUploading(true)
    setUploadProgress(0)

    try {
      console.log(`🚀 Starting upload: ${file.name}`)

      let encryptionKey = null
      if (useEncryption) {
        console.log('🔐 Generating encryption key...')
        encryptionKey = await lighthouseStorage.generateEncryptionKey()
        setUploadProgress(15)
      }

      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 80))
      }, 800)

      // Use your enhanced storage service (real or mock)
      const result = await lighthouseStorage.uploadFile(file, serviceId, encryptionKey)
      
      clearInterval(progressInterval)
      setUploadProgress(95)

      // Verify upload (works for both real and mock)
      console.log('🔍 Verifying upload...')
      const verification = await lighthouseStorage.verifyFileAccess(result.cid)
      setUploadProgress(100)

      // PRESERVE YOUR EXACT EXISTING RETURN FORMAT
      const completeResult = {
        fileName: file.name,
        fileSize: file.size,
        ipfsHash: result.cid,           // ✅ Your existing field
        ipfsUrl: result.url,            // ✅ Your existing field  
        uploadedAt: new Date().toISOString(), // ✅ Your existing field
        
        // Enhanced fields (optional - won't break existing code)
        mode: result.mode,              // 'real' or 'mock'
        encrypted: result.encrypted,
        verification: verification,
        serviceId: serviceId,
        encryptionKey: useEncryption ? encryptionKey : null
      }

      // Call your existing callback with preserved format
      onUploadComplete(completeResult)

      // Show enhanced notification with mode info
      const modeInfo = result.mode === 'real' ? '✅ REAL IPFS' : '📋 DEMO MODE'
      showNotification(
        `${modeInfo}: File uploaded! ${file.name}`,
        'success'
      )

      console.log('🎉 Upload complete:', completeResult)

    } catch (error) {
      console.error('Upload failed:', error)
      alert(`Upload failed: ${error.message}`) // ✅ Your existing error handling
      showNotification(`❌ Upload failed: ${error.message}`, 'error')
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }, [serviceId, onUploadComplete, maxFileSize, useEncryption])

  // Enhanced drag handlers (preserved functionality)
  const handleDrag = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }, [handleFile])

  // New notification system
  const showNotification = (message, type) => {
    const notification = document.createElement('div')
    notification.className = `fixed top-4 right-4 ${
      type === 'success' ? 'bg-green-500' : 'bg-red-500'
    } text-white p-3 rounded-lg shadow-lg z-50 max-w-sm text-sm`
    notification.textContent = message
    document.body.appendChild(notification)
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification)
      }
    }, 4000)
  }

  // Check if currently uploading (preserve existing prop)
  const isCurrentlyUploading = uploading || isUploading

  // Get mode info from storage service
  const modeInfo = lighthouseStorage.getMode()

  return (
    <div className="space-y-3">
      {/* Mode Status Indicator (New) */}
      <div className={`text-xs p-2 rounded-lg border ${
        modeInfo.mode === 'real' 
          ? 'bg-green-50 text-green-700 border-green-200' 
          : 'bg-blue-50 text-blue-700 border-blue-200'
      }`}>
        <div className="flex items-center justify-between">
          <span className="font-medium">
            {modeInfo.mode === 'real' ? '🌐 Real IPFS Network' : '📋 Demo Mode'}
          </span>
          <span className="text-xs opacity-75">
            {modeInfo.mode === 'real' ? 'Live uploads' : 'Mock uploads'}
          </span>
        </div>
      </div>

      {/* Encryption Option (New) */}
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="useEncryption"
          checked={useEncryption}
          onChange={(e) => setUseEncryption(e.target.checked)}
          disabled={isCurrentlyUploading}
          className="rounded border-gray-300 text-purple-600 focus:ring-purple-500 text-sm"
        />
        <label htmlFor="useEncryption" className="text-sm text-gray-700">
          🔐 Upload with encryption {modeInfo.mode === 'real' ? '(private)' : '(demo)'}
        </label>
      </div>

      {/* PRESERVED: Your existing upload area with enhancements */}
      <div 
        className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
          dragActive 
            ? 'border-purple-400 bg-purple-50' 
            : isCurrentlyUploading
            ? 'border-gray-300 bg-gray-50'
            : 'border-gray-300 hover:border-purple-400 hover:bg-purple-50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
          className="hidden"
          id="fileInput"
          disabled={isCurrentlyUploading}
        />
        
        {isCurrentlyUploading ? (
          // Enhanced upload progress
          <div className="space-y-3">
            <div className="text-purple-600 text-2xl">
              {modeInfo.mode === 'real' ? '🌐' : '📁'}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">
                Uploading to {modeInfo.mode === 'real' ? 'IPFS Network' : 'Demo Mode'}...
              </p>
              <div className="mt-2 bg-gray-200 rounded-full h-2 mx-4">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {uploadProgress}% complete
              </p>
            </div>
          </div>
        ) : (
          // PRESERVED: Your existing UI with small enhancements
          <label htmlFor="fileInput" className="cursor-pointer">
            <div className="text-purple-600 mb-2 text-2xl">
              {useEncryption ? '🔐' : (modeInfo.mode === 'real' ? '🌐' : '📁')}
            </div>
            <p className="text-sm text-gray-600">Click to upload or drag & drop</p>
            <p className="text-xs text-gray-500 mt-1">
              {modeInfo.mode === 'real' ? 'Real IPFS/Filecoin storage' : 'Demo mode storage'}
            </p>
            {maxFileSize && (
              <p className="text-xs text-gray-500 mt-1">Max: {formatFileSize(maxFileSize)}</p>
            )}
          </label>
        )}
      </div>

      {/* Network Info (New) */}
      <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
        <div className="flex items-center justify-between">
          <span>
            🌐 Network: {modeInfo.mode === 'real' ? 'IPFS + Filecoin' : 'Demo'}
          </span>
          <span>⚡ Provider: Lighthouse</span>
          {modeInfo.mode === 'real' && (
            <span className="text-green-600 font-medium text-xs">LIVE</span>
          )}
        </div>
      </div>
    </div>
  )
}

// PRESERVED: Your existing formatFileSize function
function formatFileSize(bytes) {
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
