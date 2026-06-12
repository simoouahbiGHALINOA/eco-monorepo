import React from 'react';
import { StatCard, SkillProgress } from '../../components/AcademyUI';
import { BookOpen, Award, TrendingUp, CheckCircle } from 'lucide-react';

export default function Dashboard() {
  const mockSkills = [
    { name: 'Neural Orchestration', proficiency: 0.85 },
    { name: 'Quantum Memory', proficiency: 0.42 },
    { name: 'Ethical Alignment', proficiency: 0.67 },
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Academy Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <StatCard title="Skills Mastered" value="12" icon={CheckCircle} />
        <StatCard title="Active Courses" value="4" icon={BookOpen} />
        <StatCard title="Certifications" value="3" icon={Award} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <TrendingUp size={20} /> Skill Proficiency
          </h2>
          {mockSkills.map(s => <SkillProgress key={s.name} skill={s} />)}
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold mb-6">Recommended Paths</h2>
          <div className="space-y-4">
            {['Advanced Reasoning', 'Cross-Agent Collaboration'].map(path => (
              <div key={path} className="p-4 border border-slate-100 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                <p className="font-medium">{path}</p>
                <p className="text-sm text-slate-500">Based on your current progress</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
