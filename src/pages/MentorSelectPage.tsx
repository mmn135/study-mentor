import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MentorCard from '../components/MentorCard';
import { usePlanContext } from '../context/PlanContext';
import { mentors } from '../data/mentors';

const categories = [
  { key: '全部', label: '全部导师' },
  { key: '考研', label: '考研系列' },
  { key: '高考', label: '高考系列' },
  { key: '中考', label: '中考系列' },
  { key: '英语', label: '英语系列' },
  { key: '数学', label: '数学系列' },
  { key: '公务员', label: '公考系列' },
  { key: '计算机', label: '计算机系列' },
  { key: '规划', label: '规划系列' },
];

export default function MentorSelectPage() {
  const navigate = useNavigate();
  const { setSelectedMentor, selectedMentor } = usePlanContext();
  const [category, setCategory] = useState<string>('全部');
  const [detailMentor, setDetailMentor] = useState<typeof mentors[0] | null>(null);

  const filtered = category === '全部' ? mentors : mentors.filter((m) => m.category === category);

  const handleSelect = (mentor: typeof mentors[0]) => {
    setSelectedMentor(mentor);
    navigate('/exam');
  };

  return (
    <div className="max-w-full overflow-hidden">
      {/* 页面标题区 */}
      <div className="text-center mb-6 sm:mb-10">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800 mb-1 sm:mb-2">选择你的学习导师</h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto px-4">
          每位导师都有独特的教学风格和学习方法论，选择最适合你的那一位
        </p>
      </div>

      {/* 分类标签 — 移动端横向滚动 */}
      <div className="mb-6 sm:mb-10 px-2 sm:px-0">
        <div className="flex sm:justify-center overflow-x-auto sm:overflow-visible pb-2 sm:pb-0 -mx-2 px-2 scrollbar-hide">
          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-sm flex-shrink-0">
            {categories.map((c) => (
              <button
                key={c.key}
                onClick={() => setCategory(c.key)}
                className={`px-3 sm:px-5 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                  category === c.key
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 导师卡片网格 — 移动端单列 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 px-1 sm:px-0">
        {filtered.map((mentor, i) => (
          <div
            key={mentor.id}
            className="animate-fade-in-up relative"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <MentorCard
              mentor={mentor}
              selected={selectedMentor?.id === mentor.id}
              onSelect={handleSelect}
            />
            <button
              className="absolute top-2 right-2 text-xs text-primary-500 hover:text-primary-700 bg-white/90 rounded-full px-2 py-0.5 hover:bg-white transition-colors shadow-sm border border-slate-100"
              onClick={(e) => {
                e.stopPropagation();
                setDetailMentor(mentor);
              }}
            >
              详情
            </button>
          </div>
        ))}
      </div>

      {/* 导师详情弹窗 */}
      {detailMentor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setDetailMentor(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 max-h-[85vh] overflow-y-auto animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 弹窗头部 */}
            <div className="flex items-center justify-between p-5 border-b border-slate-100 sticky top-0 bg-white rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-lg">
                  {detailMentor.avatar}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">{detailMentor.name}</h3>
                  <p className="text-xs text-slate-400">{detailMentor.title}</p>
                </div>
              </div>
              <button
                onClick={() => setDetailMentor(null)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="p-5 space-y-5">
              <div>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5">教学理念</p>
                <p className="text-slate-700 italic text-sm leading-relaxed">"{detailMentor.style.methodology}"</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">适用考试</p>
                  <p className="text-sm text-slate-700">{detailMentor.forExam.join('、')}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">学习节奏</p>
                  <p className="text-sm text-slate-700">{detailMentor.planFeatures.paceStyle}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5">代表著作 / 课程</p>
                <div className="flex flex-wrap gap-1.5">
                  {detailMentor.representativeWorks.map((w) => (
                    <span key={w} className="text-xs bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full">
                      {w}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1.5">适合人群</p>
                <div className="flex flex-wrap gap-1.5">
                  {detailMentor.suitableFor.map((s) => (
                    <span key={s} className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedMentor(detailMentor);
                  setDetailMentor(null);
                  navigate('/exam');
                }}
                className="w-full py-2.5 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors"
              >
                选择这位导师
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
