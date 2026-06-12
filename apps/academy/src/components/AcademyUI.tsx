import React from 'react';
import { BookOpen, Award, TrendingUp, CheckCircle } from 'lucide-react';

export const StatCard = ({ title, value, icon: Icon }: any) => (
  <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
    <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
      <Icon size={24} />
    </div>
    <div>
      <p className="text-sm text-slate-500">{title}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

export const SkillProgress = ({ skill }: any) => (
  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 mb-3">
    <div className="flex justify-between mb-2">
      <span className="font-medium">{skill.name}</span>
      <span className="text-sm text-slate-500">{Math.round(skill.proficiency * 100)}%</span>
    </div>
    <div className="w-full bg-slate-200 rounded-full h-2">
      <div 
        className="bg-indigo-600 h-2 rounded-full transition-all" 
        style={{ width: `${skill.proficiency * 100}%` }}
      />
    </div>
  </div>
);
