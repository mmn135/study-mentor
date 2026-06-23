import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlanContext } from '../context/PlanContext';
import { exams } from '../data/mentors';
import type { Exam } from '../types';

// 考试颜色映射（按 exam.id）
const examGradients: Record<string, string> = {
  'kaoyan': 'from-blue-500 to-indigo-600',
  'cet4': 'from-emerald-500 to-teal-600',
  'cet6': 'from-cyan-500 to-blue-600',
  'zhuanye4': 'from-teal-500 to-emerald-600',
  'zhuanye8': 'from-green-600 to-emerald-700',
  'gongwuyuan': 'from-rose-500 to-pink-600',
  'shiye': 'from-orange-400 to-amber-500',
  'jiaoshi': 'from-amber-500 to-orange-600',
  'chushi': 'from-lime-500 to-green-600',
  'zhongji': 'from-yellow-500 to-amber-600',
  'gaokao': 'from-red-500 to-rose-600',
  'zhongkao': 'from-purple-500 to-violet-600',
  'computer-level2': 'from-sky-500 to-blue-600',
  'computer-level3': 'from-indigo-500 to-purple-600',
};

export default function ExamSelectPage() {
  const navigate = useNavigate();
  const { selectedMentor, setSelectedExam } = usePlanContext();
  const [filter, setFilter] = useState<string>('all');

  // 根据当前导师过滤考试
  const availableExams = selectedMentor
    ? exams.filter(e => selectedMentor.forExam.includes(e.id))
    : exams;

  const filteredExams = filter === 'all'
    ? availableExams
    : availableExams.filter(e => e.category === filter);

  const categories = ['all', ...new Set(availableExams.map(e => e.category))];

  const handleSelect = (exam: Exam) => {
    setSelectedExam(exam);
    navigate('/config');
  };

  return (
    <div className="max-w-full overflow-hidden">
      {/* 页面标题 */}
      <div className="text-center mb-6 sm:mb-10">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800 mb-1 sm:mb-2">
          选择考试目标
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto px-2">
          {selectedMentor ? (
            <>
              当前导师：<span className="text-blue-600 font-medium">{selectedMentor.name}</span> — 请选择你要备考的考试
            </>
          ) : (
            '请选择你要备考的考试类型'
          )}
        </p>
        {selectedMentor && (
          <button
            onClick={() => navigate('/mentor')}
            className="text-xs sm:text-sm text-blue-500 hover:text-blue-700 mt-2 underline"
          >
            更换导师
          </button>
        )}
      </div>

      {/* 分类筛选 — 移动端横向滚动 */}
      <div className="mb-6 sm:mb-8 px-2 sm:px-0">
        <div className="flex sm:justify-center overflow-x-auto sm:overflow-visible pb-2 sm:pb-0 -mx-2 px-2 scrollbar-hide">
          <div className="flex gap-2 flex-shrink-0">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                  filter === cat
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'
                }`}
              >
                {cat === 'all' ? '全部' : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 考试卡片网格 — 移动端单列 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 max-w-4xl mx-auto px-1 sm:px-0">
        {filteredExams.map((exam, i) => (
          <div
            key={exam.id}
            onClick={() => handleSelect(exam)}
            className="animate-fade-in-up cursor-pointer"
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1">
              {/* 顶部彩色条 */}
              <div
                className={`h-2 bg-gradient-to-r ${examGradients[exam.id] || 'from-slate-400 to-slate-500'}`}
              />
              <div className="p-3.5 sm:p-5">
                <div className="flex items-center gap-2.5 sm:gap-3 mb-2.5 sm:mb-3">
                  <div
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center text-lg sm:text-2xl bg-gradient-to-br ${examGradients[exam.id] || 'from-slate-400 to-slate-500'} text-white shadow-md flex-shrink-0`}
                  >
                    {exam.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-slate-800 truncate">{exam.shortName}</h3>
                    <p className="text-[11px] sm:text-xs text-slate-400">{exam.category}</p>
                  </div>
                </div>
                <p className="text-[11px] sm:text-sm text-slate-500 mb-2.5 sm:mb-3 leading-relaxed line-clamp-2">{exam.name}</p>
                <p className="text-[10px] sm:text-xs text-slate-400 mb-2">📅 {exam.examTime}</p>

                {/* 难度指示器 */}
                <div className="flex items-center gap-1 mb-2.5 sm:mb-3">
                  <span className="text-[10px] sm:text-xs text-slate-400">难度：</span>
                  {[1,2,3,4,5].map(n => (
                    <span key={n} className={`text-[10px] sm:text-xs ${n <= exam.difficulty ? 'text-red-400' : 'text-slate-200'}`}>●</span>
                  ))}
                </div>

                {/* 科目 */}
                <div className="flex items-center gap-1 text-[10px] sm:text-xs text-slate-400">
                  <span>📋</span>
                  <span className="truncate">{exam.subjects.join(' · ')}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredExams.length === 0 && (
        <div className="text-center text-slate-400 mt-10">
          当前筛选条件下没有匹配的考试，请更换筛选条件
        </div>
      )}
    </div>
  );
}
