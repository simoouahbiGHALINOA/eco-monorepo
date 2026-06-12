import React from 'react';
import { BookOpen, Search } from 'lucide-react';

export default function Catalog() {
  const courses = [
    { id: 'c1', title: 'Cognitive Architecture 101', level: 'Beginner', duration: '4h' },
    { id: 'c2', title: 'Memory Graph Optimization', level: 'Advanced', duration: '12h' },
    { id: 'c3', title: 'Agentic Governance', level: 'Intermediate', duration: '8h' },
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Course Catalog</h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" 
            placeholder="Search skills..." 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
          <div key={course.id} className="p-6 bg-white rounded-xl shadow-sm border border-slate-200 hover:border-indigo-300 transition-all group">
            <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600 w-fit mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <BookOpen size={24} />
            </div>
            <h3 className="text-lg font-bold mb-2">{course.title}</h3>
            <div className="flex justify-between text-sm text-slate-500 mb-4">
              <span>{course.level}</span>
              <span>{course.duration}</span>
            </div>
            <button className="w-full py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">
              Enroll Now
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
