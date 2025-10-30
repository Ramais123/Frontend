import { useRef, useState } from 'react'
import { FiUpload, FiCamera, FiX } from 'react-icons/fi'

const ImageUpload = ({ onImageUpload, onImageAnalysis }) => {
  const fileInputRef = useRef(null)
  const [selectedImage, setSelectedImage] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState('')

  const handleFileSelect = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (JPEG, PNG, GIF)')
      return
    }

    // Validate file size (max 10MB for better quality)
    if (file.size > 10 * 1024 * 1024) {
      alert('Please select an image smaller than 10MB')
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreviewUrl(e.target.result)
    }
    reader.readAsDataURL(file)

    setSelectedImage(file)
    
    // Auto-upload and analyze
    await uploadAndAnalyzeImage(file)
  }

  const uploadAndAnalyzeImage = async (file) => {
    setIsUploading(true)
    
    try {
      const formData = new FormData()
      formData.append('symptomImage', file)

      // Send to backend for AI analysis
      const response = await fetch('http://localhost:5000/api/analyze-image', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Image analysis failed')
      }

      const analysisResult = await response.json()
      
      // Notify parent component
      if (onImageAnalysis) {
        onImageAnalysis(analysisResult)
      }
      
      if (onImageUpload) {
        onImageUpload(file)
      }

      console.log('Image analysis result:', analysisResult)

    } catch (error) {
      console.error('Image upload error:', error)
      alert('Failed to analyze image. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemoveImage = () => {
    setSelectedImage(null)
    setPreviewUrl('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="w-full">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FiCamera className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Visual Symptom Analysis</h3>
          <p className="text-gray-600 text-sm">
            Upload an image of visible symptoms for AI-powered analysis
          </p>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/*"
          className="hidden"
        />

        {!selectedImage ? (
          <div 
            onClick={handleClick}
            className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition-all duration-200 cursor-pointer"
          >
            <FiUpload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-medium mb-2">Click to upload image</p>
            <p className="text-gray-500 text-sm">
              Upload photos of rashes, skin conditions, eye issues, or visible symptoms
            </p>
            <div className="mt-4 flex justify-center space-x-4 text-xs text-gray-500">
              <span>JPEG, PNG, GIF</span>
              <span>•</span>
              <span>Max 10MB</span>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Image Preview */}
            <div className="relative">
              <img 
                src={previewUrl} 
                alt="Symptom preview" 
                className="w-full h-48 object-cover rounded-xl border border-gray-200"
              />
              <button
                onClick={handleRemoveImage}
                className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-1 rounded-full transition-colors"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            {/* Upload Status */}
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${isUploading ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`}></div>
                  <span className="text-sm font-medium text-blue-800">
                    {isUploading ? 'AI Analyzing Image...' : 'Image Ready for Analysis'}
                  </span>
                </div>
                <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                  {selectedImage.name}
                </span>
              </div>
              
              {isUploading && (
                <div className="mt-2 w-full bg-blue-200 rounded-full h-1.5">
                  <div className="bg-blue-600 h-1.5 rounded-full animate-pulse w-3/4"></div>
                </div>
              )}
            </div>

            {/* Analysis Tips */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <h4 className="text-sm font-semibold text-gray-900 mb-2">Tips for Better Analysis:</h4>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>• Use good lighting and clear focus</li>
                <li>• Capture the affected area clearly</li>
                <li>• Include multiple angles if needed</li>
                <li>• Avoid filters or edited images</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ImageUpload