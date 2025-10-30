import React, { useState } from 'react';

const Telehealth = () => {
  const [formData, setFormData] = useState({
    name: '',
    issue: '',
    contact: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // In real implementation: Send to backend, connect to doctor
    alert('Your request has been submitted. A doctor will contact you shortly.');
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6">Connect with a Doctor</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Your Name"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          className="w-full p-3 border rounded"
          required
        />
        
        <textarea
          placeholder="Describe your health issue"
          value={formData.issue}
          onChange={(e) => setFormData({...formData, issue: e.target.value})}
          className="w-full p-3 border rounded h-32"
          required
        />
        
        <input
          type="text"
          placeholder="Phone/Email"
          value={formData.contact}
          onChange={(e) => setFormData({...formData, contact: e.target.value})}
          className="w-full p-3 border rounded"
          required
        />
        
        <button 
          type="submit"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg"
        >
          Request Doctor Consultation
        </button>
      </form>
      
      {/* Optional: Simple chat simulation */}
      <div className="mt-8 border rounded-lg p-4">
        <h3 className="font-semibold mb-2">Quick Chat with Health Assistant</h3>
        <p className="text-sm text-gray-600">Ask simple health questions...</p>
        {/* Implement basic chat here */}
      </div>
    </div>
  );
};

export default Telehealth;