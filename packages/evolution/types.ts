export interface Skill {
  id: string;
  name: string;
  category: string;
  proficiency: number; // 0 to 1
  lastUpdated: Date;
  masteryLevel: 'Novice' | 'Intermediate' | 'Advanced' | 'Expert';
}

export interface LearningPath {
  id: string;
  skillId: string;
  modules: Module[];
  progress: number;
}

export interface Module {
  id: string;
  title: string;
  content: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  isCompleted: boolean;
}

export interface BenchmarkResult {
  skillId: string;
  score: number;
  timestamp: Date;
  passed: boolean;
}

export interface BenchmarkMetric {
  name: string;
  value: number;
}
