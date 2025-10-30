import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const Admin = () => {
  const statsData = [
    { symptom: 'Fever', cases: 145 },
    { symptom: 'Cough', cases: 128 },
    { symptom: 'Headache', cases: 98 },
    { symptom: 'Fatigue', cases: 76 },
  ];

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Admin Dashboard</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Total Users</h3>
          <p className="text-2xl">1,247</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Diagnoses Today</h3>
          <p className="text-2xl">89</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Doctor Consults</h3>
          <p className="text-2xl">34</p>
        </div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-xl font-semibold mb-4">Most Common Symptoms</h3>
        <BarChart width={600} height={300} data={statsData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="symptom" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="cases" fill="#8884d8" />
        </BarChart>
      </div>
    </div>
  );
};
export default Admin;