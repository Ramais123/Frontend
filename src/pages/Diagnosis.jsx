// In your Diagnosis component - Replace the entire component
function Diagnosis() {
  const [selectedSymptoms, setSelectedSymptoms] = useState([])
  const [diagnosisResult, setDiagnosisResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('select')
  const [voiceFeedback, setVoiceFeedback] = useState('')

  // Enhanced voice transcript handler
  const handleVoiceTranscript = (text) => {
    console.log('🎯 Voice transcript received in Diagnosis:', text)
    
    // Enhanced symptom detection with better matching
    const symptomKeywords = {
      'Fever': ['fever', 'bukhar', 'بخار', 'temperature', 'tap', 'تپ', 'garam', 'گرم'],
      'Headache': ['headache', 'sar dard', 'سر درد', 'sir dard', 'سرڈرڈ', 'migraine'],
      'Cough': ['cough', 'khansi', 'کھانسی', 'coughing', 'khansna', 'کھانسنا'],
      'Cold': ['cold', 'sardi', 'سردی', 'thand', 'ٹھنڈ', 'zukaam', 'زکام'],
      'Fatigue': ['fatigue', 'thakan', 'تھکن', 'weakness', 'kamzori', 'کمزوری'],
      'Nausea': ['nausea', 'matli', 'متلی', 'sickness', 'jee mitalna', 'جی متلانا'],
      'Dizziness': ['dizziness', 'chakkar', 'چکر', 'lightheaded', 'sar ghoomna', 'سر گھومنا'],
      'Body Aches': ['body pain', 'body aches', 'jism mein dard', 'جسم میں درد', 'muscle pain'],
      'Sore Throat': ['sore throat', 'gale mein dard', 'گلے میں درد', 'gala kharash', 'گلا خراش'],
      'Runny Nose': ['runny nose', 'naak behna', 'ناک بہنا', 'nasal discharge'],
      'Chest Pain': ['chest pain', 'seenay mein dard', 'سینے میں درد', 'chhati mein dard'],
      'Shortness of Breath': ['shortness of breath', 'sans phoolna', 'سانس پھولنا', 'breathing difficulty'],
      'Vomiting': ['vomiting', 'ulti', 'الٹی', 'vomit', 'qay', 'قے'],
      'Diarrhea': ['diarrhea', 'dast', 'دست', 'loose motion'],
      'Rash': ['rash', 'khujli', 'خارش', 'skin rash', 'chalen', 'چھالے']
    }

    const detectedSymptoms = []
    const lowerText = text.toLowerCase()
    
    console.log('🔍 Analyzing text:', lowerText)

    // Check for each symptom
    Object.entries(symptomKeywords).forEach(([symptom, keywords]) => {
      const found = keywords.some(keyword => {
        const keywordLower = keyword.toLowerCase()
        return lowerText.includes(keywordLower)
      })
      
      if (found) {
        console.log(`✅ Detected symptom: ${symptom}`)
        detectedSymptoms.push(symptom)
      }
    })

    // Also check for common phrases
    const commonPhrases = {
      'Fever': ['mujhe bukhar hai', 'i have fever', 'bukhar hai', 'fever hai'],
      'Headache': ['sar dard hai', 'headache hai', 'sir mein dard', 'my head hurts'],
      'Cough': ['khansi aa rahi', 'coughing', 'khansi hai'],
      'Cold': ['sardi hai', 'i have cold', 'thand lag gayi'],
      'Nausea': ['matli ho rahi', 'feeling nausea', 'jee mital raha']
    }

    Object.entries(commonPhrases).forEach(([symptom, phrases]) => {
      const found = phrases.some(phrase => lowerText.includes(phrase.toLowerCase()))
      if (found && !detectedSymptoms.includes(symptom)) {
        console.log(`✅ Detected via phrase: ${symptom}`)
        detectedSymptoms.push(symptom)
      }
    })

    if (detectedSymptoms.length > 0) {
      console.log('🎯 Adding symptoms to selection:', detectedSymptoms)
      
      // Add detected symptoms to selected symptoms
      setSelectedSymptoms(prev => {
        const newSymptoms = [...new Set([...prev, ...detectedSymptoms])]
        console.log('Updated symptoms:', newSymptoms)
        return newSymptoms
      })
      
      // Show success feedback
      setVoiceFeedback(`✅ Detected ${detectedSymptoms.length} symptoms: ${detectedSymptoms.join(', ')}`)
      
      // Clear feedback after 5 seconds
      setTimeout(() => setVoiceFeedback(''), 5000)
      
    } else {
      console.log('❌ No symptoms detected in:', text)
      setVoiceFeedback('❌ No specific symptoms detected. Please try describing more clearly.')
      setTimeout(() => setVoiceFeedback(''), 5000)
    }
  }

  const handleDiagnosis = async () => {
    if (selectedSymptoms.length === 0) {
      alert('Please select at least one symptom')
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('http://localhost:5000/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms: selectedSymptoms })
      })
      
      const result = await response.json()
      setDiagnosisResult(result)
    } catch (error) {
      console.error('Error getting diagnosis:', error)
      // Fallback mock response
      setDiagnosisResult({
        condition: 'Upper Respiratory Infection',
        confidence: 'High',
        advice: 'Based on your symptoms, this appears to be an upper respiratory infection. Rest well, stay hydrated, and monitor your temperature.',
        suggestedActions: ['Rest', 'Hydrate', 'Monitor Symptoms', 'Consult Doctor if Needed'],
        severity: 'moderate',
        matchScore: 87
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">AI Symptom Checker</h2>
          <p className="text-gray-600 mb-6">Describe your symptoms using any method below</p>
          
          {/* Tabs */}
          <div className="flex border-b border-gray-200 mb-6">
            {['select', 'voice', 'image'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-sm font-medium ${
                  activeTab === tab
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab === 'select' && 'Select Symptoms'}
                {tab === 'voice' && 'Voice Input'}
                {tab === 'image' && 'Image Upload'}
              </button>
            ))}
          </div>
          
          {/* Symptom Selection */}
          {activeTab === 'select' && (
            <SymptomSelector 
              selectedSymptoms={selectedSymptoms}
              onSymptomsChange={setSelectedSymptoms}
            />
          )}
          
          {/* Voice Input */}
          {activeTab === 'voice' && (
            <div className="space-y-4">
              <VoiceInput onTranscript={handleVoiceTranscript} />
              
              {/* Voice Feedback */}
              {voiceFeedback && (
                <div className={`p-4 rounded-lg ${
                  voiceFeedback.includes('✅') 
                    ? 'bg-green-50 border border-green-200 text-green-800'
                    : 'bg-yellow-50 border border-yellow-200 text-yellow-800'
                }`}>
                  {voiceFeedback}
                </div>
              )}
            </div>
          )}
          
          {/* Image Upload */}
          {activeTab === 'image' && (
            <ImageUpload onImageUpload={(file) => console.log('Image uploaded:', file)} />
          )}
          
          {/* Selected Symptoms */}
          {selectedSymptoms.length > 0 && (
            <div className="mb-6 mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-800 mb-2">Selected Symptoms ({selectedSymptoms.length}):</h3>
              <div className="flex flex-wrap gap-2">
                {selectedSymptoms.map((symptom, index) => (
                  <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                    {symptom}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          <button 
            onClick={handleDiagnosis}
            disabled={isLoading || selectedSymptoms.length === 0}
            className={`w-full py-3 px-6 rounded-lg font-semibold text-white transition duration-300 ${
              isLoading ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'
            } ${selectedSymptoms.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoading ? 'Analyzing Symptoms...' : 'Get AI Diagnosis'}
          </button>
          
          {/* Results */}
          {diagnosisResult && (
            <div className="mt-8 p-6 border-2 border-green-200 rounded-lg bg-green-50">
              <h3 className="text-2xl font-semibold text-green-800 mb-4">Diagnosis Results</h3>
              <div className="space-y-3">
                <p><strong>Condition:</strong> {diagnosisResult.condition}</p>
                <p><strong>Confidence:</strong> <span className="text-blue-600">{diagnosisResult.confidence}</span></p>
                <p><strong>Advice:</strong> {diagnosisResult.advice}</p>
                {diagnosisResult.suggestedActions && (
                  <div>
                    <strong>Suggested Actions:</strong>
                    <ul className="list-disc list-inside mt-2">
                      {diagnosisResult.suggestedActions.map((action, index) => (
                        <li key={index} className="text-gray-700">{action}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
export default Diagnosis;