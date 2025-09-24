"use client"
import { useState, useRef, useEffect } from 'react'
import { Upload, File, CheckCircle, XCircle, ExternalLink, Trash2 } from 'lucide-react'
import { lighthouseStorage } from '../../../integrations/lighthouse/storage'

export default function FileUploadSection({ storagePurchases, onUploadComplete }) {
  const [uploadProgress, setUploadProgress] = useState(null)
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    // Load previously uploaded files
    const files = lighthouseStorage.getUploadedFiles()
    setUploadedFiles(files)
  }, [])

  const handleFileSelect = (files) => {
    if (files && files.length > 0) {
      Array.from(files).forEach(file => uploadFile(file))
    }
  }

  const uploadFile = async (file) => {
    if (!file) return

    const fileId = Date.now() + Math.random()
    
    setUploadProgress({
      id: fileId,
      fileName: file.name,
      fileSize: file.size,
      status: 'uploading',
      progress: 0
    })

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev && prev.id === fileId && prev.progress < 90) {
            return { ...prev, progress: prev.progress + 10 }
          }
          return prev
        })
      }, 200)

      console.log('🚀 Starting file upload:', file.name)
      
      const result = await lighthouseStorage.uploadFile(file, 'user-storage')
      
      clearInterval(progressInterval)
      
      setUploadProgress({
        id: fileId,
        fileName: file.name,
        fileSize: file.size,
        status: 'complete',
        progress: 100,
        result
      })

      // Add to uploaded files list
      setUploadedFiles(prev => [result, ...prev])
      
      // Notify parent component
      onUploadComplete?.(result)

      // Clear progress after 3 seconds
      setTimeout(() => {
        setUploadProgress(prev => prev?.id === fileId ? null : prev)
      }, 3000)

      console.log('✅ Upload successful:', result)

    } catch (error) {
      console.error('❌ Upload failed:', error)
      
      setUploadProgress({
        id: fileId,
        fileName: file.name,
        fileSize: file.size,
        status: 'error',
        progress: 0,
        error: error.message
      })

      setTimeout(() => {
        setUploadProgress(prev => prev?.id === fileId ? null : prev)
      }, 5000)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const files = e.dataTransfer.files
    handleFileSelect(files)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setDragOver(false)
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const deleteFile = (cid) => {
    setUploadedFiles(prev => prev.filter(f => f.cid !== cid))
  }

  const getStorageMode = () => {
    const mode = lighthouseStorage.getMode()
    return mode.mode === 'real' ? '🌐 Real IPFS Storage' : '📋 Demo Mode'
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">📁 Your Lighthouse Storage</h3>
        <div className="text-sm text-gray-500">{getStorageMode()}</div>
      </div>

      {/* Storage Status */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg mb-6 border border-green-200">
        <div className="flex items-center space-x-2 mb-2">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <span className="text-sm font-medium text-green-800">Storage Service Active</span>
        </div>
        <p className="text-xs text-green-600">
          Files uploaded to IPFS network and archived on Filecoin for permanent storage
        </p>
      </div>

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer ${
          dragOver 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h4 className="text-lg font-medium text-gray-700 mb-2">
          {dragOver ? 'Drop files here' : 'Upload to IPFS/Filecoin'}
        </h4>
        <p className="text-sm text-gray-500 mb-4">
          Drag and drop files here, or click to browse
        </p>
        <p className="text-xs text-gray-400">
          Powered by Lighthouse Network • Max 10MB per file
        </p>
        
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => handleFileSelect(e.target.files)}
          accept="*/*"
        />
      </div>

      {/* Upload Progress */}
      {uploadProgress && (
        <div className="mt-6 p-4 border rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              {uploadProgress.status === 'uploading' && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              )}
              {uploadProgress.status === 'complete' && (
                <CheckCircle className="w-4 h-4 text-green-600" />
              )}
              {uploadProgress.status === 'error' && (
                <XCircle className="w-4 h-4 text-red-600" />
              )}
              <span className="text-sm font-medium">{uploadProgress.fileName}</span>
            </div>
            <span className="text-xs text-gray-500">
              {formatFileSize(uploadProgress.fileSize)}
            </span>
          </div>
          
          {uploadProgress.status === 'uploading' && (
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress.progress}%` }}
              ></div>
            </div>
          )}
          
          {uploadProgress.status === 'complete' && uploadProgress.result && (
            <div className="mt-2 space-y-1">
              <p className="text-xs text-green-600">✅ Upload successful!</p>
              <p className="text-xs text-gray-500 font-mono break-all">
                CID: {uploadProgress.result.cid}
              </p>
              {uploadProgress.result.url && (
                <a 
                  href={uploadProgress.result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:text-blue-800 flex items-center space-x-1"
                >
                  <span>View on IPFS Gateway</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}
          
          {uploadProgress.status === 'error' && (
            <p className="text-xs text-red-600 mt-1">❌ {uploadProgress.error}</p>
          )}
        </div>
      )}

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="mt-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Uploaded Files</h4>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {uploadedFiles.map((file) => (
              <div key={file.cid} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-3">
                  <File className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{file.fileName}</p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(file.fileSize)} • {file.mode} • {new Date(file.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {file.url && (
                    <a 
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 text-gray-400 hover:text-blue-600"
                      title="View file"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    onClick={() => deleteFile(file.cid)}
                    className="p-1 text-gray-400 hover:text-red-600"
                    title="Remove from list"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Storage Analytics */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{uploadedFiles.length}</p>
            <p className="text-xs text-gray-500">Files Stored</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">
              {formatFileSize(uploadedFiles.reduce((sum, file) => sum + file.fileSize, 0))}
            </p>
            <p className="text-xs text-gray-500">Total Size</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">
              {uploadedFiles.filter(f => f.mode === 'real').length}
            </p>
            <p className="text-xs text-gray-500">Real IPFS</p>
          </div>
        </div>
      </div>
    </div>
  )
}
