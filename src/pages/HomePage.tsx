import { useNavigate } from 'react-router-dom';
import { APP_TITLE, APP_SUBTITLE } from '../config';

const features = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="8" r="4" stroke="#2563eb" strokeWidth="1.5"/>
        <path d="M4 20c0-4 4-7 8-7s8 3 8 7" stroke="#2563eb" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: '选导师',
    desc: '从刘晓燕、张雪峰等 8+ 位名师中选择教学风格',
    color: '#eff6ff',
    border: '#bfdbfe',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="4" width="18" height="18" rx="2" stroke="#f59e0b" strokeWidth="1.5"/>
        <path d="M16 2v4M8 2v4M3 10h18" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: '定目标',
    desc: '确定考试目标：考研、四六级、公考、教资等',
    color: '#fffbeb',
    border: '#fde68a',
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="#10b981" strokeWidth="1.5" strokeLinejoin="round"/>
      </svg>
    ),
    title: '出计划',
    desc: '自动生成学习日程，支持导出和打印',
    color: '#ecfdf5',
    border: '#6ee7b7',
  },
];

const stats = [
  { num: '8+', label: '明星导师' },
  { num: '10+', label: '考试类型' },
  { num: '1-6', label: '月灵活周期' },
  { num: '100%', label: '个性化定制' },
];

const mentors = [
  { name: '刘晓燕', tag: '考研英语', color: 'from-rose-400 to-pink-500' },
  { name: '张雪峰', tag: '考研规划', color: 'from-blue-400 to-indigo-500' },
  { name: '徐涛', tag: '考研政治', color: 'from-amber-400 to-orange-500' },
  { name: '唐迟', tag: '考研阅读', color: 'from-emerald-400 to-teal-500' },
  { name: '李永乐', tag: '考研数学', color: 'from-violet-400 to-purple-500' },
  { name: '肖秀荣', tag: '政治冲刺', color: 'from-rose-400 to-red-500' },
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="max-w-full overflow-hidden">
      {/* Hero 区 */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-amber-50 opacity-60" />
        <div className="relative text-center py-12 sm:py-16 md:py-20 px-4">
          {/* 标签 */}
          <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/80 backdrop-blur-sm border border-primary-100 rounded-full px-3 sm:px-4 py-1.5 text-xs sm:text-sm text-primary-700 mb-4 sm:mb-6 shadow-sm">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-green-400 animate-pulse" />
            免费使用 · 无需下载 · 支持手机/电脑
          </div>

          {/* 主标题 */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-slate-800 mb-2 sm:mb-4 tracking-tight px-2">
            <span className="inline-block">📚</span> {APP_TITLE}
          </h1>
          <p className="text-sm sm:text-lg md:text-xl text-slate-500 mb-1 sm:mb-2 font-medium">{APP_SUBTITLE}</p>
          <p className="text-xs sm:text-sm text-slate-400 mb-6 sm:mb-10 max-w-lg mx-auto px-4">
            覆盖考研、四六级、高考、中考、公考、计算机等考 14 种考试类型
          </p>

          {/* CTA 按钮 */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-12 px-2">
            <button
              onClick={() => navigate('/mentor')}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl bg-primary-600 text-white text-sm sm:text-base font-semibold hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              🚀 开始定制计划
            </button>
            <button
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto px-6 py-3 sm:py-3.5 rounded-xl border border-slate-300 text-slate-600 text-sm sm:text-base font-medium hover:bg-slate-50 transition-all"
            >
              登录 / 注册
            </button>
          </div>

          {/* 统计数字 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 max-w-2xl mx-auto px-2">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-primary-600">{s.num}</div>
                <div className="text-[11px] sm:text-xs md:text-sm text-slate-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 特色卡片 */}
      <div className="max-w-4xl mx-auto px-4 py-10 sm:py-16">
        <h2 className="text-lg sm:text-xl font-bold text-slate-800 text-center mb-1 sm:mb-2">三步生成专属学习计划</h2>
        <p className="text-xs sm:text-sm text-slate-400 text-center mb-6 sm:mb-10">简单三步，开启高效备考之路</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="relative bg-white rounded-2xl p-4 sm:p-6 border transition-all hover:shadow-lg hover:-translate-y-1"
              style={{ borderColor: f.border }}
            >
              <div className="absolute -top-3 -left-3 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary-600 text-white text-xs sm:text-sm font-bold flex items-center justify-center shadow-md">
                {i + 1}
              </div>
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center mb-3 sm:mb-4"
                style={{ backgroundColor: f.color }}
              >
                {f.icon}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-800 mb-1 sm:mb-2">{f.title}</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 导师预览 */}
      <div className="bg-slate-50 py-10 sm:py-16 px-3 sm:px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 text-center mb-1 sm:mb-2">明星导师团队</h2>
          <p className="text-xs sm:text-sm text-slate-400 text-center mb-6 sm:mb-10">每位导师都有独特的教学风格和学习方法论</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {mentors.map((m) => (
              <div
                key={m.name}
                className={`bg-gradient-to-br ${m.color} rounded-xl p-3 sm:p-4 text-white text-center shadow-md hover:shadow-lg transition-shadow cursor-pointer`}
                onClick={() => navigate('/mentor')}
              >
                <div className="text-sm sm:text-lg font-bold">{m.name}</div>
                <div className="text-[10px] sm:text-xs opacity-80 mt-1">{m.tag}</div>
              </div>
            ))}
          </div>
          <div className="text-center mt-6 sm:mt-8">
            <button
              onClick={() => navigate('/mentor')}
              className="text-xs sm:text-sm text-primary-600 hover:text-primary-700 font-medium hover:underline"
            >
              查看全部导师 →
            </button>
          </div>
        </div>
      </div>

      {/* 底部说明 */}
      <div className="text-center text-xs text-slate-400 py-10 px-4">
        <p>学习计划由 AI 辅助生成，仅供参考。请结合个人实际情况灵活调整。</p>
        <p className="mt-1">© 2026 学习导师计划 · 让备考更高效</p>
      </div>
    </div>
  );
}
