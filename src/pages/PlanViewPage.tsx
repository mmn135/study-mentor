import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePlanContext } from '../context/PlanContext';
import { useAuth } from '../context/AuthContext';
import { PHASE_COLORS } from '../config';
import { downloadICS } from '../utils/calendarExport';
import type { StudyPlan, DailyTask } from '../types';

const cardClass = 'bg-white rounded-xl border border-slate-200 p-5';

/** 按用户名读取所有已保存计划 */
function loadPlansForUser(username: string): any[] {
  const storageKey = `study_plans_${username}`;
  const saved = localStorage.getItem(storageKey);
  return saved ? JSON.parse(saved) : [];
}

/** 保存计划到 localStorage（按用户名分桶） */
function savePlanToAccount(username: string, planName: string, mentorId: string, examId: string, config: any, planData: any) {
  const storageKey = `study_plans_${username}`;
  const saved = localStorage.getItem(storageKey);
  const plans = saved ? JSON.parse(saved) : [];
  
  const newPlan = {
    id: 'plan_' + Date.now(),
    name: planName,
    mentor_id: mentorId,
    exam_id: examId,
    config,
    plan_data: planData,
    created_at: new Date().toISOString(),
  };
  
  plans.unshift(newPlan);
  localStorage.setItem(storageKey, JSON.stringify(plans));
  return newPlan.id;
}

export default function PlanViewPage() {
  const { generatedPlan: ctxPlan, viewMode, setViewMode, resetPlan, planConfig } = usePlanContext();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [calExported, setCalExported] = useState(false);

  // 保存弹窗状态
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [planName, setPlanName] = useState('');
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  // 保存成功横幅（持久显示，不自动消失）
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [savedPlanName, setSavedPlanName] = useState('');

  // ——— 从 URL 参数读取指定计划（支持「我的计划」中点击查看） ———
  const planId = searchParams.get('planId');
  const loadedFromStorage: StudyPlan | null = useMemo(() => {
    if (!planId || !user) return null;
    const plans = loadPlansForUser(user.username);
    const found = plans.find((p: any) => p.id === planId);
    return found?.plan_data ?? null;
  }, [planId, user]);

  // 优先使用 URL 加载的计划，否则用 context 中刚生成的计划
  const generatedPlan = loadedFromStorage || ctxPlan;

  if (!generatedPlan) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-500 text-lg">暂无计划数据</p>
        <button
          onClick={() => navigate('/config')}
          className="mt-4 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          返回定制计划
        </button>
      </div>
    );
  }

  const handlePrint = () => window.print();
  const handleNew = () => { resetPlan(); navigate('/'); };

  const handleSaveClick = () => {
    if (!user) {
      // 未登录 → 弹登录提示
      setShowLoginPrompt(true);
      return;
    }
    // 已登录 → 弹命名框
    const defaultName = `${generatedPlan.mentor.name}·${generatedPlan.exam.shortName}备考计划`;
    setPlanName(defaultName);
    setShowSaveModal(true);
  };

  const confirmSave = () => {
    const name = planName.trim() || `${generatedPlan.mentor.name}·${generatedPlan.exam.shortName}备考计划`;
    savePlanToAccount(
      user!.username,
      name,
      generatedPlan.mentor.id,
      generatedPlan.exam.id,
      planConfig,
      generatedPlan
    );
    setShowSaveModal(false);
    setSavedPlanName(name);
    setSaveSuccess(true);
  };

  const intensityMap: Record<string, string> = { light: '轻松型', standard: '标准型', intensive: '高强度型' };
  const levelMap: Record<string, string> = { beginner: '基础薄弱', intermediate: '中等水平', advanced: '较好', excellent: '优秀' };

  return (
    <div>
      {/* ——— 登录提示弹窗 ——— */}
      {showLoginPrompt && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4" onClick={() => setShowLoginPrompt(false)}>
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-4">
              <span className="text-4xl">🔐</span>
              <h3 className="text-lg font-bold text-slate-800 mt-2">请先登录</h3>
              <p className="text-sm text-slate-500 mt-1">登录后可以保存计划到您的账户，随时查看和管理</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => { setShowLoginPrompt(false); navigate('/login'); }}
                className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                去登录
              </button>
              <button
                onClick={() => { setShowLoginPrompt(false); navigate('/register'); }}
                className="flex-1 py-2.5 rounded-lg border border-blue-200 text-blue-600 text-sm font-medium hover:bg-blue-50 transition-colors"
              >
                注册账号
              </button>
            </div>
            <button
              onClick={() => setShowLoginPrompt(false)}
              className="w-full mt-3 text-xs text-slate-400 hover:text-slate-600 transition-colors py-1"
            >
              暂不登录
            </button>
          </div>
        </div>
      )}

      {/* ——— 命名保存弹窗 ——— */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4" onClick={() => setShowSaveModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-800 mb-1">💾 保存学习计划</h3>
            <p className="text-xs text-slate-400 mb-4">给这个计划起个名字，方便以后查找</p>
            <input
              type="text"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 mb-1"
              placeholder="输入计划名称..."
              autoFocus
              onKeyDown={(e) => { if (e.key === 'Enter') confirmSave(); }}
            />
            <p className="text-xs text-slate-400 mb-4">保存到账户：{user?.username}</p>
            <div className="flex gap-2">
              <button
                onClick={confirmSave}
                className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                确认保存
              </button>
              <button
                onClick={() => setShowSaveModal(false)}
                className="flex-1 py-2.5 rounded-lg border border-slate-200 text-slate-500 text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 顶部工具栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 no-print">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">📚 {generatedPlan.mentor.name}风格 · {generatedPlan.exam.shortName}备考计划</h2>
          <p className="text-sm text-slate-500 mt-1">生成时间：{new Date(generatedPlan.generatedAt).toLocaleString('zh-CN')}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setViewMode('calendar')} className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${viewMode === 'calendar' ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'border-slate-300 text-slate-600 hover:bg-slate-50'}`}>
            📅 日历
          </button>
          <button onClick={() => setViewMode('list')} className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${viewMode === 'list' ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'border-slate-300 text-slate-600 hover:bg-slate-50'}`}>
            📋 列表
          </button>
          <button onClick={handleSaveClick} className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${saveSuccess ? 'bg-green-500 text-white border-green-500 shadow-sm' : 'border-slate-300 text-slate-600 hover:bg-slate-50'}`}>
            {saveSuccess ? '✅ 已保存' : '💾 保存计划'}
          </button>
          <button onClick={handlePrint} className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 text-slate-600 hover:bg-slate-50 transition-colors">
            🖨️ 打印
          </button>
          <button onClick={() => {
            downloadICS(generatedPlan);
            setCalExported(true);
            setTimeout(() => setCalExported(false), 3000);
          }} className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${calExported ? 'bg-orange-50 text-orange-700 border-orange-200' : 'border-slate-300 text-slate-600 hover:bg-slate-50'}`}>
            {calExported ? '✅ 已下载' : '📅 导出到日历'}
          </button>
          <button onClick={handleNew} className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 text-slate-600 hover:bg-slate-50 transition-colors">
            🔄 重新定制
          </button>
        </div>
      </div>

      {/* ——— 保存成功横幅（持久显示） ——— */}
      {saveSuccess && (
        <div className="mb-6 p-4 sm:p-5 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 no-print shadow-sm animate-fade-in-up">
          <div className="flex items-start gap-3">
            <span className="text-3xl">✅</span>
            <div>
              <p className="text-sm font-bold text-green-800">保存成功！</p>
              <p className="text-xs text-green-600 mt-0.5">
                计划「{savedPlanName}」已存入您的账户
              </p>
              <p className="text-xs text-green-500 mt-0.5">
                可在「📂 我的计划」中随时查看和管理
              </p>
            </div>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => navigate('/my-plans')}
              className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors shadow-sm"
            >
              📂 查看我的计划
            </button>
            <button
              onClick={() => setSaveSuccess(false)}
              className="px-3 py-2 rounded-lg border border-green-200 text-green-600 text-sm hover:bg-green-100 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* 日历导入指南 */}
      {calExported && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl no-print">
          <h3 className="text-sm font-bold text-orange-800 mb-2">📲 如何导入手机日历</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-orange-700">
            <div>
              <p className="font-medium mb-1">🍎 iPhone</p>
              <ol className="space-y-0.5 pl-4 list-decimal">
                <li>点击已下载的 .ics 文件</li>
                <li>选择「添加到日历」</li>
                <li>点右上角「全部添加」</li>
                <li>日历 App 每天会自动提醒</li>
              </ol>
            </div>
            <div>
              <p className="font-medium mb-1">🤖 安卓 / 夸克</p>
              <ol className="space-y-0.5 pl-4 list-decimal">
                <li>用「文件管理」找到下载的 .ics 文件</li>
                <li>点开 → 选「日历」打开</li>
                <li>点「导入」→ 选择本地日历</li>
                <li>每天到点自动弹提醒！</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* 基本信息卡片 */}
      <div className={`${cardClass} mb-6`}>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          <div>
            <p className="text-xs text-slate-400">导师风格</p>
            <p className="text-sm font-medium text-slate-700">{generatedPlan.mentor.name}</p>
            <div className="flex gap-1 mt-1 flex-wrap">
              {generatedPlan.mentor.style.keywords.slice(0, 2).map((k: string) => (
                <span key={k} className="inline-flex px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">{k}</span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs text-slate-400">考试目标</p>
            <p className="text-sm font-medium text-slate-700">{generatedPlan.exam.shortName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">计划周期</p>
            <p className="text-sm font-medium text-slate-700">{generatedPlan.startDate} ~ {generatedPlan.endDate}</p>
            <p className="text-xs text-slate-500">{generatedPlan.totalWeeks}周 · {generatedPlan.totalDays}天</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">学习强度</p>
            <p className="text-sm font-medium text-slate-700">{intensityMap[generatedPlan.config.intensity] || '标准型'}</p>
            <p className="text-xs text-slate-500">总{generatedPlan.totalHours}学时</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">当前水平</p>
            <p className="text-sm font-medium text-slate-700">{levelMap[generatedPlan.config.currentLevel] || '中等'}</p>
            {generatedPlan.config.targetScore && <p className="text-xs text-slate-500">目标：{generatedPlan.config.targetScore}</p>}
          </div>
        </div>
      </div>

      {/* 导师教学理念 */}
      {generatedPlan.teachingPhilosophy && (
        <div className={`${cardClass} mb-6 bg-gradient-to-r from-slate-50 to-blue-50 border-blue-100`}>
          <div className="flex items-start gap-3">
            <span className="text-2xl">🎓</span>
            <div>
              <p className="text-sm font-medium text-slate-700 mb-1">{generatedPlan.mentor.name}老师的教学理念</p>
              <p className="text-sm text-slate-600 leading-relaxed">"{generatedPlan.teachingPhilosophy}"</p>
            </div>
          </div>
        </div>
      )}

      {/* 导师寄语 */}
      <div className={`${cardClass} mb-6 bg-blue-50 border-blue-100`}>
        <div className="flex items-start gap-3">
          <span className="text-3xl">💬</span>
          <div>
            <p className="text-sm font-medium text-blue-700 mb-1">{generatedPlan.mentor.name}老师的寄语</p>
            <p className="text-sm text-blue-600 italic">"{generatedPlan.mentor.style.greeting}"</p>
          </div>
        </div>
      </div>

      {/* 阶段概览 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {generatedPlan.phases.map((phase, i) => (
          <div key={phase.name} className={cardClass} style={{ borderLeftWidth: '4px', borderLeftColor: PHASE_COLORS[phase.name] || '#6366f1' }}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-slate-700">{phase.name}</h3>
              <span className="text-xs text-slate-400">第{phase.startWeek}-{phase.endWeek}周</span>
            </div>
            <p className="text-xs text-slate-500 mb-3">{phase.focus}</p>
            <div className="bg-slate-100 rounded-full h-2 w-full">
              <div className="h-full rounded-full" style={{
                width: `${Math.round((phase.weeks.length / generatedPlan.totalWeeks) * 100)}%`,
                backgroundColor: PHASE_COLORS[phase.name] || '#6366f1',
              }} />
            </div>
            <p className="text-xs text-slate-400 mt-1">{phase.weeks.length}周 · {phase.weeks.length * (generatedPlan.config.studyDaysPerWeek || 6)}天</p>
          </div>
        ))}
      </div>

      {/* 计划详情 */}
      {viewMode === 'calendar' ? <CalendarView plan={generatedPlan} /> : <ListView plan={generatedPlan} />}

      {/* 资源推荐 */}
      <div className={`${cardClass} mt-6`}>
        <h3 className="text-lg font-bold text-slate-800 mb-4">📖 推荐学习资源</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-slate-600 mb-2">推荐教材/课程</p>
            <ul className="space-y-1">
              {generatedPlan.resources.textbooks.map((t: string, i: number) => (
                <li key={i} className="text-sm text-slate-500 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />{t}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-600 mb-2">推荐习题/模拟卷</p>
            <ul className="space-y-1">
              {generatedPlan.resources.exercises.slice(0, 3).map((e: string, i: number) => (
                <li key={i} className="text-sm text-slate-500 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />{e}
                </li>
              ))}
              {generatedPlan.resources.mockExams.slice(0, 3).map((m: string, i: number) => (
                <li key={i} className="text-sm text-slate-500 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />{m}
                </li>
              ))}
            </ul>
          </div>
          {generatedPlan.resources.specialMethods && generatedPlan.resources.specialMethods.length > 0 && (
            <div className="sm:col-span-2">
              <p className="text-sm font-medium text-slate-600 mb-2">📌 {generatedPlan.mentor.name}专属学习方法</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {generatedPlan.resources.specialMethods.map((m: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-slate-600 bg-green-50 rounded-lg p-2.5">
                    <span className="text-green-500 flex-shrink-0">✅</span>
                    <span>{m}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 免责声明 */}
      <div className="mt-8 p-4 bg-slate-100 rounded-lg">
        <p className="text-xs text-slate-500">
          ⚠️ 重要提示：本学习计划由 AI 辅助生成，仅供学习参考，不构成任何考试通过保证。计划中的考试时间、政策、大纲等信息来源于公开资料，请以官方最新公告为准。导师风格为 AI 模拟，不代表导师本人观点或认可。建议结合个人实际情况灵活调整计划内容。
        </p>
      </div>
    </div>
  );
}

// 日历视图
function CalendarView({ plan }: { plan: StudyPlan }) {
  return (
    <div className="space-y-6">
      {plan.phases.map((phase) => (
        <div key={phase.name} className={cardClass}>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: PHASE_COLORS[phase.name] || '#6366f1' }} />
            <span className="font-medium text-slate-700">{phase.name}（第{phase.startWeek}-{phase.endWeek}周）</span>
          </div>
          <div className="space-y-4">
            {phase.weeks.map((week) => (
              <div key={week.weekNumber}>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="inline-flex px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">第{week.weekNumber}周</span>
                  <span className="text-xs text-slate-500">{week.goal}</span>
                </div>
                {week.weekMethod && (
                  <div className="mb-2 inline-flex px-2 py-0.5 rounded-full text-xs bg-green-50 text-green-700">
                    📌 本周方法：{week.weekMethod}
                  </div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {week.tasks.map((day, dIdx) => (
                    <div key={dIdx} className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-medium text-slate-600">{day.day}</p>
                        {day.date && <p className="text-xs text-slate-400">{day.date}</p>}
                      </div>
                      {day.tasks.slice(0, 2).map((task: DailyTask['tasks'][0], tIdx: number) => (
                        <div key={tIdx} className="text-xs text-slate-500 mb-0.5 truncate" title={task.content}>• {task.content}</div>
                      ))}
                      {day.tasks.length > 2 && <p className="text-xs text-slate-400">+{day.tasks.length - 2} 项任务</p>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// 列表视图
function ListView({ plan }: { plan: StudyPlan }) {
  const [openPhases, setOpenPhases] = useState<Set<string>>(() => new Set(plan.phases.map((p: any) => p.name)));

  const togglePhase = (name: string) => {
    const next = new Set(openPhases);
    if (next.has(name)) next.delete(name); else next.add(name);
    setOpenPhases(next);
  };

  return (
    <div className="space-y-4">
      {plan.phases.map((phase) => {
        const isOpen = openPhases.has(phase.name);
        return (
          <div key={phase.name} className={cardClass}>
            <button onClick={() => togglePhase(phase.name)} className="w-full flex items-center justify-between text-left">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PHASE_COLORS[phase.name] || '#6366f1' }} />
                <span className="font-medium">{phase.name}</span>
                <span className="text-xs text-slate-400">第{phase.startWeek}-{phase.endWeek}周 · {phase.weeks.length * (plan.config.studyDaysPerWeek || 6)}天</span>
              </div>
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            {isOpen && (
              <div className="mt-4 space-y-3 pl-5">
                {phase.weeks.map((week, wIdx) => (
                  <div key={week.weekNumber}>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <p className="text-sm font-medium text-slate-700">第{week.weekNumber}周 — {week.goal}</p>
                    </div>
                    {week.weekMethod && (
                      <div className="mb-2 inline-flex px-2 py-0.5 rounded-full text-xs bg-green-50 text-green-700">
                        📌 本周方法：{week.weekMethod}
                      </div>
                    )}
                    <div className="space-y-2">
                      {week.tasks.map((day, dIdx) => (
                        <div key={dIdx} className="bg-slate-50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-xs font-medium text-slate-600">{day.day}</p>
                            {day.date && <p className="text-xs text-slate-400">· {day.date}</p>}
                          </div>
                          <div className="space-y-1">
                            {day.tasks.map((task: DailyTask['tasks'][0], tIdx: number) => (
                              <div key={tIdx} className="flex items-start gap-2 text-xs text-slate-500">
                                <span className="text-slate-300 flex-shrink-0 mt-0.5">☐</span>
                                <span className="text-slate-400 w-10 flex-shrink-0">{task.duration}</span>
                                <span>{task.content}</span>
                                {task.tip && <span className="text-green-500 text-xs ml-1">💡 {task.tip}</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    {wIdx < phase.weeks.length - 1 && <div className="border-t border-slate-200 my-3" />}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
