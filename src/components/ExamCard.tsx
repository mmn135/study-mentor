import type { Exam } from '../types';

interface ExamCardProps {
  exam: Exam;
  selected: boolean;
  onSelect: (exam: Exam) => void;
}

const StarIcon = ({ filled }: { filled: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 20 20" fill={filled ? '#f59e0b' : '#e2e8f0'}>
    <path d="M10 1l2.39 4.84L18 6.76l-3.97 3.87.94 5.47L10 13.5l-4.97 2.6.94-5.47L2 6.76l5.61-.92L10 1z"/>
  </svg>
);

const categoryThemeMap: Record<string, string> = {
  '考研': 'bg-primary-50 text-primary-700',
  '公考': 'bg-amber-50 text-amber-700',
};

export default function ExamCard({ exam, selected, onSelect }: ExamCardProps) {
  const difficultyStars = Array.from({ length: 5 }, (_, i) => i < exam.difficulty);
  const tagClass = categoryThemeMap[exam.category] || 'bg-slate-100 text-slate-600';

  return (
    <div
      className={`bg-white rounded-xl border-2 p-5 cursor-pointer transition-all ${
        selected ? 'selected border-primary-500' : 'border-slate-200 hover:border-primary-300 hover:shadow-md'
      }`}
      onClick={() => onSelect(exam)}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-base font-bold text-slate-800">{exam.shortName}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{exam.name}</p>
        </div>
        <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${tagClass}`}>
          {exam.category}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <span className="text-slate-400">难度：</span>
          {difficultyStars.map((filled, i) => (
            <StarIcon key={i} filled={filled} />
          ))}
        </div>
        <p className="text-xs text-slate-500">
          <span className="text-slate-400">时间：</span>
          {exam.examTime}
        </p>
        <p className="text-xs text-slate-500">
          <span className="text-slate-400">建议备考：</span>
          {exam.recommendedDuration}
        </p>
      </div>

      <div className="flex flex-wrap gap-1 mb-3">
        {exam.subjects.slice(0, 4).map((s) => (
          <span key={s} className="text-xs text-slate-500 bg-slate-50 px-2 py-0.5 rounded">
            {s}
          </span>
        ))}
        {exam.subjects.length > 4 && (
          <span className="text-xs text-slate-400">+{exam.subjects.length - 4}</span>
        )}
      </div>

      <button
        className={`w-full py-2 rounded-lg text-sm font-medium transition-all ${
          selected
            ? 'bg-primary-600 text-white shadow-sm'
            : 'border border-primary-300 text-primary-600 hover:bg-primary-50'
        }`}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(exam);
        }}
      >
        {selected ? '✓ 已选择' : '选择此考试'}
      </button>
    </div>
  );
}
