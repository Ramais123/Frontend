import React, { useState, useEffect } from 'react';
import healthArticles from '../data/healthArticles.json';

const HealthLibrary = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredArticles, setFilteredArticles] = useState(healthArticles);

  useEffect(() => {
    const results = healthArticles.filter(article =>
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.content.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredArticles(results);
  }, [searchTerm]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6">Health Education Library</h2>
      
      <input
        type="text"
        placeholder="Search health topics..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="w-full p-3 border rounded-lg mb-6"
      />
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredArticles.map(article => (
          <div key={article.id} className="border rounded-lg p-4 hover:shadow-md">
            <h3 className="text-xl font-semibold mb-2">{article.title}</h3>
            <p className="text-gray-600">{article.excerpt}</p>
            <button className="text-blue-600 mt-2">Read More</button>
          </div>
        ))}
      </div>
    </div>
  );
};
export default HealthLibrary;