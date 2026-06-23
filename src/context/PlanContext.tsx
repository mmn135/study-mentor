import { createContext, useContext, useState, type ReactNode, useCallback } from 'react';
import type { Mentor, Exam, PlanConfig, StudyPlan } from '../types';

interface PlanContextValue {
  selectedMentor: Mentor | null;
  selectedExam: Exam | null;
  planConfig: Partial<PlanConfig>;
  generatedPlan: StudyPlan | null;
  viewMode: 'calendar' | 'list';
  setSelectedMentor: (mentor: Mentor | null) => void;
  setSelectedExam: (exam: Exam | null) => void;
  setPlanConfig: (config: Partial<PlanConfig>) => void;
  setGeneratedPlan: (plan: StudyPlan | null) => void;
  setViewMode: (mode: 'calendar' | 'list') => void;
  resetPlan: () => void;
}

const PlanContext = createContext<PlanContextValue | null>(null);

export function PlanProvider({ children }: { children: ReactNode }) {
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [planConfig, setPlanConfigState] = useState<Partial<PlanConfig>>({});
  const [generatedPlan, setGeneratedPlan] = useState<StudyPlan | null>(null);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');

  const setPlanConfig = useCallback(
    (config: Partial<PlanConfig>) =>
      setPlanConfigState((prev) => ({ ...prev, ...config })),
    [],
  );

  const resetPlan = useCallback(() => {
    setSelectedMentor(null);
    setSelectedExam(null);
    setPlanConfigState({});
    setGeneratedPlan(null);
    setViewMode('calendar');
  }, []);

  return (
    <PlanContext.Provider
      value={{
        selectedMentor,
        selectedExam,
        planConfig,
        generatedPlan,
        viewMode,
        setSelectedMentor,
        setSelectedExam,
        setPlanConfig,
        setGeneratedPlan,
        setViewMode,
        resetPlan,
      }}
    >
      {children}
    </PlanContext.Provider>
  );
}

export function usePlanContext(): PlanContextValue {
  const ctx = useContext(PlanContext);
  if (!ctx) {
    throw new Error('usePlanContext must be used within a PlanProvider');
  }
  return ctx;
}
