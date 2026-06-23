import type { Mentor } from '../types';

interface Props {
  mentor: Mentor;
  selected: boolean;
  onSelect: (mentor: Mentor) => void;
}

const styleColors: Record<string, { bg: string; border: string; text: string }> = {
  '考研': { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
  '公务员': { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700' },
};

export default function MentorCard({ mentor, selected, onSelect }: Props) {
  const colors = styleColors[mentor.category] || { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700' };

  return (
    <div
      onClick={() => onSelect(mentor)}
      className={`relative rounded-2xl border-2 p-3.5 sm:p-5 cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 ${
        selected
          ? 'border-primary-500 shadow-md ring-2 ring-primary-200'
          : `border-slate-200 hover:${colors.border}`
      } bg-white w-full`}
    >
      {/* 选中标记 */}
      {selected && (
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-primary-600 text-white flex items-center justify-center text-[10px] sm:text-xs z-10">
          ✓
        </div>
      )}

      {/* 头像区域 */}
      <div className="flex items-center gap-2.5 sm:gap-3 mb-2.5 sm:mb-3">
        <div
          className={`w-11 h-11 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-lg sm:text-2xl shadow-sm flex-shrink-0 ${colors.bg}`}
        >
          {mentor.avatar}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-slate-800 truncate">{mentor.name}</h3>
          <p className="text-[11px] sm:text-xs text-slate-400 truncate">{mentor.title}</p>
        </div>
      </div>

      {/* 标签 */}
      <div className="flex flex-wrap gap-1 mb-2.5 sm:mb-3">
        <span className={`text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
          {mentor.category}
        </span>
        {mentor.forExam.slice(0, 2).map((e) => (
          <span key={e} className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 truncate max-w-[80px]">
            {e}
          </span>
        ))}
      </div>

      {/* 教学风格摘要 */}
      <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-2 leading-relaxed">
        {mentor.style.methodology}
      </p>

      {/* 点击提示 */}
      <div className="mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-slate-100 flex items-center justify-between">
        <span className="text-[10px] sm:text-xs text-slate-400">点击选择</span>
        <span className="text-[10px] sm:text-xs text-primary-500 font-medium">了解详情 →</span>
      </div>
    </div>
  );
}
