import { useState, useEffect, useRef } from 'react'
import { FiMic, FiMicOff, FiAlertCircle, FiCheck, FiSearch, FiWifi, FiWifiOff, FiGlobe, FiMessageCircle } from 'react-icons/fi'

const VoiceInput = ({ onTranscript, onSymptomsDetected }) => {
  const [isListening, setIsListening] = useState(false)
  const [language, setLanguage] = useState('en-US')
  const [transcript, setTranscript] = useState('')
  const [isSupported, setIsSupported] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [detectedSymptoms, setDetectedSymptoms] = useState([])
  const [networkStatus, setNetworkStatus] = useState('online')
  const [useFallback, setUseFallback] = useState(false)
  const [manualInput, setManualInput] = useState('')
  
  const recognitionRef = useRef(null)
  const speechTimeoutRef = useRef(null)

  // Enhanced symptom detection dictionary
  const symptomKeywords = {
    'Fever': {
      en: ['fever', 'temperature', 'hot', 'burning'],
      ur: ['bukhar', 'بخار', 'tap', 'تپ'],
      hi: ['bukhar', 'बुखार', 'jwar', 'ज्वर'],
      phrases: ['mujhe bukhar hai', 'मुझे बुखार है', 'i have fever']
    },
    'Headache': {
      en: ['headache', 'head pain', 'migraine'],
      ur: ['sar dard', 'سر درد', 'sir dard', 'سرڈرڈ'],
      hi: ['sir dard', 'सर दर्द', 'sir mein dard', 'सिर में दर्द'],
      phrases: ['sir mein dard hai', 'सिर में दर्द है', 'my head hurts']
    },
    'Cough': {
      en: ['cough', 'coughing', 'khansi'],
      ur: ['khansi', 'کھانسی'],
      hi: ['khansi', 'खांसी', 'khaansi'],
      phrases: ['khansi aa rahi hai', 'खांसी आ रही है']
    },
    'Cold': {
      en: ['cold', 'sneeze', 'runny nose'],
      ur: ['sardi', 'سردی', 'zukaam', 'زکام'],
      hi: ['sardi', 'सर्दी', 'jukam', 'जुकाम'],
      phrases: ['sardi hai', 'सर्दी है', 'i have cold']
    },
    'Body Pain': {
      en: ['body pain', 'body ache', 'muscle pain'],
      ur: ['jism mein dard', 'جسم میں درد', 'body dard'],
      hi: ['body dard', 'बॉडी दर्द', 'jism mein dard', 'जिस्म में दर्द'],
      phrases: ['body mein dard hai', 'बॉडी में दर्द है']
    },
    'Chest Pain': {
      en: ['chest pain', 'chest discomfort'],
      ur: ['seenay mein dard', 'سینے میں درد'],
      hi: ['chhati mein dard', 'छाती में दर्द'],
      phrases: ['chhati mein dard hai', 'छाती में दर्द है']
    },
    'Stomach Pain': {
      en: ['stomach pain', 'abdominal pain', 'belly pain'],
      ur: ['pet dard', 'پیٹ درد'],
      hi: ['pet dard', 'पेट दर्द'],
      phrases: ['pet mein dard hai', 'पेट में दर्द है']
    },
    'Nausea': {
      en: ['nausea', 'vomiting', 'sickness'],
      ur: ['matli', 'متلی', 'ulti', 'الٹی'],
      hi: ['matli', 'मतली', 'ulti', 'उल्टी'],
      phrases: ['matli ho rahi hai', 'मतली हो रही है']
    },
    'Dizziness': {
      en: ['dizziness', 'vertigo', 'lightheaded'],
      ur: ['chakkar', 'چکر'],
      hi: ['chakkar', 'चक्कर'],
      phrases: ['chakkar aa rahe hain', 'चक्कर आ रहे हैं']
    },
    'Fatigue': {
      en: ['fatigue', 'tiredness', 'weakness'],
      ur: ['thakan', 'تھکن', 'kamzori', 'کمزوری'],
      hi: ['thakan', 'थकान', 'kamjori', 'कमजोरी'],
      phrases: ['bahut thakaan hai', 'बहुत थकान है']
    }
  }

  // Test which languages are actually supported
  const testLanguageSupport = async (lang) => {
    return new Promise((resolve) => {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (!SpeechRecognition) {
        resolve(false)
        return
      }

      const testRecognition = new SpeechRecognition()
      testRecognition.lang = lang
      testRecognition.continuous = false
      testRecognition.interimResults = false
      
      let supported = true
      
      testRecognition.onerror = (event) => {
        if (event.error === 'language-not-supported') {
          supported = false
        }
        resolve(supported)
      }

      testRecognition.onstart = () => {
        testRecognition.stop()
        resolve(true)
      }

      try {
        testRecognition.start()
        // Auto-reject after 1 second
        setTimeout(() => {
          testRecognition.stop()
          resolve(true) // Assume supported if no error
        }, 1000)
      } catch (error) {
        resolve(false)
      }
    })
  }

  // Language configuration with actual support testing
  const [languageSupport, setLanguageSupport] = useState({
    'en-US': { name: 'English', supported: true, tested: false },
    'hi-IN': { name: 'Hindi', supported: true, tested: false },
    'ur-PK': { name: 'Urdu', supported: true, tested: false }
  })

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setIsSupported(false)
      setError('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.')
      return
    }

    // Test language support
    const testAllLanguages = async () => {
      const newSupport = { ...languageSupport }
      for (const lang of Object.keys(newSupport)) {
        const isSupported = await testLanguageSupport(lang)
        newSupport[lang] = {
          ...newSupport[lang],
          supported: isSupported,
          tested: true
        }
      }
      setLanguageSupport(newSupport)

      // If current language is not supported, switch to English
      if (!newSupport[language].supported) {
        setLanguage('en-US')
        setError(`Urdu recognition not supported in your browser. Switched to English.`)
      }
    }

    testAllLanguages()

    // Network status monitoring
    const handleOnline = () => {
      setNetworkStatus('online')
      setError('')
    }

    const handleOffline = () => {
      setNetworkStatus('offline')
      setError('Network connection required for voice recognition')
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      if (speechTimeoutRef.current) {
        clearTimeout(speechTimeoutRef.current)
      }
    }
  }, [])

  const detectSymptoms = (text) => {
    const lowerText = text.toLowerCase()
    const detected = []
    
    console.log('🔍 Analyzing text for symptoms:', text)

    Object.entries(symptomKeywords).forEach(([symptom, keywords]) => {
      const foundEn = keywords.en.some(keyword => lowerText.includes(keyword.toLowerCase()))
      const foundUrHi = keywords.ur.some(keyword => lowerText.includes(keyword.toLowerCase())) || 
                       keywords.hi.some(keyword => lowerText.includes(keyword.toLowerCase()))
      const foundPhrase = keywords.phrases.some(phrase => lowerText.includes(phrase.toLowerCase()))

      if (foundEn || foundUrHi || foundPhrase) {
        console.log(`✅ Detected: ${symptom}`)
        detected.push(symptom)
      }
    })

    return detected
  }

  const initializeRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    
    if (!SpeechRecognition) {
      throw new Error('Speech recognition not available')
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = language
    recognition.maxAlternatives = 3

    recognition.onstart = () => {
      setIsListening(true)
      setError('')
      setSuccess(false)
      setTranscript('')
      setDetectedSymptoms([])
    }

    recognition.onresult = (event) => {
      let finalTranscript = ''
      let interimTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        const transcript = result[0].transcript
        
        if (result.isFinal) {
          finalTranscript += transcript
          console.log('🎯 Final transcript:', transcript, 'Confidence:', result[0].confidence)
        } else {
          interimTranscript += transcript
        }
      }

      const currentTranscript = finalTranscript || interimTranscript
      setTranscript(currentTranscript)

      if (finalTranscript) {
        processTranscript(finalTranscript)
      }
    }

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error)
      
      let errorMessage = ''
      
      switch (event.error) {
        case 'network':
          errorMessage = 'Network connectivity issue. Try these solutions:'
          setUseFallback(true)
          break
        case 'not-allowed':
          errorMessage = 'Microphone access denied. Please allow microphone permissions.'
          break
        case 'audio-capture':
          errorMessage = 'No microphone detected. Please check your microphone.'
          break
        case 'language-not-supported':
          errorMessage = `Urdu recognition not available. Switching to English.`
          setLanguage('en-US')
          break
        default:
          errorMessage = `Speech recognition failed. Try manual input below.`
          setUseFallback(true)
      }
      
      setError(errorMessage)
      stopListening()
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    return recognition
  }

  const processTranscript = (text) => {
    const cleanedTranscript = text.trim()
    
    if (cleanedTranscript) {
      console.log('🎯 Processing transcript:', cleanedTranscript)
      
      const symptoms = detectSymptoms(cleanedTranscript)
      setDetectedSymptoms(symptoms)
      setSuccess(true)

      if (onTranscript && typeof onTranscript === 'function') {
        onTranscript(cleanedTranscript)
      }
      
      if (onSymptomsDetected && typeof onSymptomsDetected === 'function' && symptoms.length > 0) {
        onSymptomsDetected(symptoms)
      }

      speechTimeoutRef.current = setTimeout(() => {
        stopListening()
      }, 2000)
    }
  }

  const startListening = async () => {
    if (!isSupported) return

    if (!navigator.onLine) {
      setError('Network connection required for voice recognition')
      setUseFallback(true)
      return
    }

    // Check if language is supported
    if (languageSupport[language] && !languageSupport[language].supported) {
      setError(`${languageSupport[language].name} not supported. Switching to English.`)
      setLanguage('en-US')
      return
    }

    setError('')
    setSuccess(false)
    setTranscript('')
    setDetectedSymptoms([])
    setUseFallback(false)

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true })
      
      recognitionRef.current = initializeRecognition()
      if (recognitionRef.current) {
        recognitionRef.current.start()
        
        speechTimeoutRef.current = setTimeout(() => {
          if (isListening) {
            setError('Voice input timed out. Please try again or use manual input.')
            setUseFallback(true)
            stopListening()
          }
        }, 25000)
      }
    } catch (error) {
      console.error('Error starting speech recognition:', error)
      
      if (error.name === 'NotAllowedError') {
        setError('Microphone permission denied. Please allow microphone access.')
      } else {
        setError('Failed to start voice recognition. Please use manual input below.')
        setUseFallback(true)
      }
    }
  }

  const stopListening = () => {
    if (speechTimeoutRef.current) {
      clearTimeout(speechTimeoutRef.current)
    }
    
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch (error) {
        console.error('Error stopping speech recognition:', error)
      }
      recognitionRef.current = null
    }
    setIsListening(false)
  }

  const handleManualSubmit = () => {
    if (manualInput.trim()) {
      processTranscript(manualInput.trim())
      setManualInput('')
    }
  }

  const handleQuickInput = (text) => {
    setManualInput(text)
    processTranscript(text)
  }

  const toggleListening = () => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage)
    if (isListening) {
      stopListening()
    }
  }

  useEffect(() => {
    return () => {
      if (speechTimeoutRef.current) {
        clearTimeout(speechTimeoutRef.current)
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  if (!isSupported) {
    return (
      <div className="mb-6 p-4 border border-red-200 rounded-xl bg-red-50">
        <div className="flex items-center space-x-3">
          <FiAlertCircle className="w-5 h-5 text-red-600" />
          <div>
            <h3 className="text-sm font-semibold text-red-800 mb-1">Voice Input Unavailable</h3>
            <p className="text-red-700 text-sm">
              Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mb-6 p-6 border border-gray-200 rounded-xl bg-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900 flex items-center space-x-2">
          <FiMic className="w-4 h-4 text-blue-600" />
          <span>Voice Symptom Detection</span>
        </h3>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1">
            {networkStatus === 'online' ? (
              <FiWifi className="w-4 h-4 text-green-500" />
            ) : (
              <FiWifiOff className="w-4 h-4 text-red-500" />
            )}
            <span className="text-xs text-gray-500">{networkStatus}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`w-2 h-2 rounded-full ${isListening ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></span>
            <span className="text-xs text-gray-500 font-medium">
              {isListening ? 'Listening...' : 'Ready'}
            </span>
          </div>
        </div>
      </div>

      {/* Language Selection */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recognition Language
          </label>
          <select 
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            disabled={isListening}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-sm"
          >
            {Object.entries(languageSupport).map(([code, config]) => (
              <option key={code} value={code} disabled={!config.supported}>
                {config.name} {config.tested && !config.supported && '(Not Supported)'}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            {language === 'ur-PK' && 'Urdu works best on Chrome with stable internet'}
          </p>
        </div>
        
        <div className="sm:mt-6">
          <button
            onClick={toggleListening}
            disabled={networkStatus === 'offline' || (languageSupport[language] && !languageSupport[language].supported)}
            className={`flex items-center justify-center px-6 py-3 rounded-xl font-semibold text-white transition-all duration-200 min-w-[140px] ${
              isListening 
                ? 'bg-red-600 hover:bg-red-700' 
                : networkStatus === 'offline' || (languageSupport[language] && !languageSupport[language].supported)
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isListening ? (
              <>
                <FiMicOff className="w-4 h-4 mr-2" />
                Stop
              </>
            ) : (
              <>
                <FiMic className="w-4 h-4 mr-2" />
                Start Voice
              </>
            )}
          </button>
        </div>
      </div>

      {/* Manual Input Fallback */}
      {(useFallback || error) && (
        <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-center space-x-3 mb-3">
            <FiMessageCircle className="w-5 h-5 text-orange-600" />
            <div>
              <h4 className="font-semibold text-orange-800 text-sm mb-1">Alternative Input Method</h4>
              <p className="text-orange-700 text-sm">You can type your symptoms below:</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="Type your symptoms here (e.g., fever, headache)..."
              className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              onKeyPress={(e) => e.key === 'Enter' && handleManualSubmit()}
            />
            <button
              onClick={handleManualSubmit}
              disabled={!manualInput.trim()}
              className="px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Analyze
            </button>
          </div>

          {/* Quick Input Buttons */}
          <div className="mt-3">
            <p className="text-xs text-orange-700 mb-2">Quick input:</p>
            <div className="flex flex-wrap gap-2">
              {['Fever and headache', 'Cough and cold', 'Stomach pain', 'Body pain and fatigue'].map((text) => (
                <button
                  key={text}
                  onClick={() => handleQuickInput(text)}
                  className="px-3 py-2 bg-orange-100 text-orange-700 rounded-lg text-xs font-medium hover:bg-orange-200 transition-colors"
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Real-time Transcript & Results */}
      {transcript && (
        <div className="space-y-4 mb-4">
          <div className={`p-4 rounded-lg border ${
            success ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'
          }`}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-xs font-medium text-gray-700 mb-2">
                  {success ? 'Analysis Complete' : 'Listening...'}
                </p>
                <p className="text-sm text-gray-900 leading-relaxed">
                  "{transcript}"
                </p>
              </div>
              {success && <FiCheck className="w-5 h-5 text-green-500 ml-3" />}
            </div>
          </div>

          {/* Detected Symptoms */}
          {detectedSymptoms.length > 0 && (
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center space-x-2 mb-3">
                <FiSearch className="w-4 h-4 text-green-600" />
                <h4 className="font-semibold text-green-800 text-sm">Symptoms Detected</h4>
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {detectedSymptoms.map((symptom, index) => (
                  <span 
                    key={index}
                    className="bg-green-100 text-green-800 px-3 py-1.5 rounded-lg text-sm font-medium border border-green-200"
                  >
                    {symptom}
                  </span>
                ))}
              </div>
              <p className="text-green-700 text-xs">
                ✅ These symptoms have been automatically added to your analysis.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="p-4 bg-red-50 rounded-lg border border-red-200">
          <div className="flex items-center space-x-3">
            <FiAlertCircle className="w-5 h-5 text-red-600" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800 mb-1">Voice Input Issue</p>
              <p className="text-red-700 text-sm">{error}</p>
              {error.includes('network') && (
                <div className="mt-2 p-2 bg-red-100 rounded">
                  <p className="text-xs text-red-800 font-medium mb-1">Try these solutions:</p>
                  <ul className="text-xs text-red-800 space-y-1">
                    <li>• Switch to English language temporarily</li>
                    <li>• Use the manual text input above</li>
                    <li>• Check your internet connection</li>
                    <li>• Try using Chrome browser</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Tips */}
      <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-xs text-blue-800 font-medium mb-2">💡 Tips for better recognition:</p>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• <strong>For Urdu:</strong> Use Chrome browser with good internet</li>
          <li>• <strong>Quick fix:</strong> Switch to English if Urdu fails</li>
          <li>• <strong>Always available:</strong> Use manual text input above</li>
          <li>• Speak clearly in a quiet environment</li>
        </ul>
      </div>
    </div>
  )
}

export default VoiceInput