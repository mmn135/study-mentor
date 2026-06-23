export interface Mentor {
  id: string;
  name: string;
  title: string;
  avatar: string;
  category: string;
  subcategory: string;
  forExam: string[];
  style: {
    keywords: string[];
    tone: string;
    methodology: string;
    greeting: string;
  };
  planFeatures: {
    dailyStructure: string;
    emphasisAreas: string[];
    paceStyle: string;
    specialMethods: string[];
    taskDistribution: Record<string, number>;
    weeklyTemplate?: Record<string, string>;
  };
  suitableFor: string[];
  bio: string;
  representativeWorks: string[];
  teachingPhilosophy?: string;
}

export interface Exam {
  id: string;
  name: string;
  shortName: string;
  category: string;
  icon: string;
  examTime: string;
  subjects: string[];
  difficulty: number;
  stages: {
    [key: string]: { ratio: number; focus: string };
  };
  recommendedDuration: string;
  notes: string;
}

export interface PlanConfig {
  mentorId: string;
  examId: string;
  currentLevel: 'beginner' | 'intermediate' | 'advanced' | 'excellent';
  dailyHours: '1-2' | '3-4' | '5-6' | '6+';
  weakAreas: string[];
  targetScore: string;
  planDuration: '1month' | '2months' | '3months' | '4months' | '6months' | '9months' | '12months' | 'custom';
  customDuration?: number;
  intensity: 'light' | 'standard' | 'intensive';
  studyDaysPerWeek: 5 | 6 | 7;
  startDate: string;
}

export interface WeeklyPlan {
  weekNumber: number;
  phase: string;
  goal: string;
  focus?: string;
  weekMethod?: string;
  tasks: DailyTask[];
}

export interface DailyTask {
  day: string;
  date?: string;
  tasks: {
    timeSlot: string;
    taskType: string;
    content: string;
    duration: string;
    tip?: string;
  }[];
}

export interface StudyPlan {
  id: string;
  config: PlanConfig;
  mentor: Mentor;
  exam: Exam;
  generatedAt: string;
  startDate: string;
  endDate: string;
  totalWeeks: number;
  totalDays: number;
  totalHours: number;
  teachingPhilosophy?: string;
  phases: {
    name: string;
    startWeek: number;
    endWeek: number;
    focus: string;
    weeks: WeeklyPlan[];
  }[];
  resources: {
    textbooks: string[];
    exercises: string[];
    mockExams: string[];
    courses: string[];
    specialMethods?: string[];
  };
}

export interface AppState {
  step: 'home' | 'mentor-select' | 'exam-select' | 'plan-config' | 'plan-view';
  selectedMentor: Mentor | null;
  selectedExam: Exam | null;
  planConfig: Partial<PlanConfig>;
  generatedPlan: StudyPlan | null;
  viewMode: 'calendar' | 'list';
}
