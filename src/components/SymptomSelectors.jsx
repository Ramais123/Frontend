import { useState } from 'react';

export default function SymptomSelector({ selectedSymptoms, onSymptomsChange }) {
  const [searchTerm, setSearchTerm] = useState('');
  
  const symptomCategories = {
    "General": ['Fever', 'Fatigue', 'Weakness', 'Weight Loss'],
    "Respiratory": ['Cough', 'Shortness of Breath', 'Chest Pain', 'Runny Nose'],
    "Digestive": ['Nausea', 'Vomiting', 'Diarrhea', 'Abdominal Pain'],
    "Neurological": ['Headache', 'Dizziness', 'Confusion', 'Seizures'],
    "Musculoskeletal": ['Body Aches', 'Joint Pain', 'Back Pain', 'Muscle Weakness'],
    "Skin": ['Rash', 'Itching', 'Swelling', 'Skin Discoloration']
  };

  const allSymptoms = Object.values(symptomCategories).flat();

  const filteredSymptoms = allSymptoms.filter(symptom =>
    symptom.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleSymptom = (symptom) => {
    if (selectedSymptoms.includes(symptom)) {
      onSymptomsChange(selectedSymptoms.filter(s => s !== symptom));
    } else {
      onSymptomsChange([...selectedSymptoms, symptom]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="🔍 Search symptoms..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-4 pl-12 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
        />
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {Object.keys(symptomCategories).map(category => (
          <button
            key={category}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-colors"
          >
            {category}
          </button>
        ))}
      </div>

      {/* Symptoms Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-96 overflow-y-auto">
        {filteredSymptoms.map(symptom => (
          <button
            key={symptom}
            onClick={() => toggleSymptom(symptom)}
            className={`p-3 rounded-xl border-2 transition-all duration-300 text-left ${
              selectedSymptoms.includes(symptom)
                ? 'bg-blue-100 border-blue-500 text-blue-700 shadow-md'
                : 'bg-white border-gray-200 text-gray-700 hover:border-blue-300 hover:shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{symptom}</span>
              {selectedSymptoms.includes(symptom) && (
                <span className="text-blue-600 text-lg">✓</span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}