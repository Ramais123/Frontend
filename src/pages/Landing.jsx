// Example component structure
import React from 'react';
import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Navigation */}
      <nav className="p-4">...</nav>
      
      {/* Hero Section */}
      <div className="text-center py-16">
        <h1 className="text-5xl font-bold text-gray-800">
          Smart Sehat Pakistan
        </h1>
        <p className="text-xl text-gray-600 mt-4">
          AI-Powered Health for Every Home
        </p>
        
        <div className="mt-8">
          <Link to="/diagnosis" className="bg-blue-600 text-white px-6 py-3 rounded-lg mr-4">
            Start Diagnosis
          </Link>
          <Link to="/library" className="border border-blue-600 text-blue-600 px-6 py-3 rounded-lg">
            Health Library
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Landing;