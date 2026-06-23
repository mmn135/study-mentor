import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlanContext } from '../context/PlanContext';
import { useAuth } from '../context/AuthContext';
import {
  LEVEL_OPTIONS,
  HOURS_OPTIONS,
  DURATION_OPTIONS,
  INTENSITY_OPTIONS,
  DAYS_OPTIONS,
} from '../config';
import type { Mentor } from '../types';

const inputClass =
  'w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white';
const labelClass = 'block text-sm font-medium text-slate-700 mb-1.5';
const helpClass = 'text-xs text-slate-400 mt-0.5';
const cardClass = 'bg-white rounded-xl border border-slate-200 p-5';

// 导师专属每日任务模板（深度蒸馏）
const mentorDailyTasks: Record<string, string[][]> = {
  'liu-xiaoyan': [
    ['晨读跟读（30min）', '词汇新单元+例句朗读', '长难句跟读+翻译', '听力真题跟读', '作文模板朗读+背诵', '本周错题朗读复习', '休息（轻度听力）'],
    ['词汇：新词30个+复习昨日', '长难句拆解3句（主谓宾定位）', '语法：从句类型判断训练', '词汇复习（艾宾浩斯D2）', '长难句拆解3句（嵌套结构）', '本周词汇总复习', '休息'],
    ['阅读真题精读1篇（限时20min）', '逐句翻译+生词整理', '错题逻辑分析', '阅读真题精读1篇', '本周阅读错题重做', '整套阅读限时训练', '休息'],
    ['写作：小作文模板背诵+仿写', '大作文：图表/图画描述练习', '翻译：真题句子翻译5句', '写作+翻译综合练习', '本周作文批改自查', '全真模考（写作+翻译）', '休息'],
  ],
  'zhang-xuefeng': [
    ['院校信息浏览（10min）+ 昨日复盘', '目标院校录取数据分析', '同专业报录比趋势研究', '院校专业课参考书目梳理', '导师研究方向初探', '本周院校信息汇总表', '休息+下周目标'],
    ['重点科目深度学习（按黄金时间分配）', '次重点科目+真题初练', '弱项科目专项突破', '各科交叉复习（防疲劳）', '今日复习+院校信息更新', '全真模考（按目标院校风格）', '休息'],
    ['时间分配优化：记录今日各科目用时', '根据进度调整明日计划', '阶段性目标评估（月度）', '信息差更新：目标院校最新动态', '本周学习效果自评', '调整下周复习策略', '休息'],
  ],
  'xu-tao': [
    ['昨日思维导图快速回顾（10min）', '马原：视频+思维导图绘制', '毛中特：逻辑框架整理', '史纲：时间线卡片制作', '思修：核心概念串联', '本周框架默写（A4纸）', '休息（只看时政）'],
    ['对应习题训练（单选+多选）', '错题分析：标注知识盲区', '关键词串联记忆法练习', '真题选择题分类精练', '错题本更新+重做', '整套真题选择题（限时）', '休息'],
    ['时政热点整理（本周国内外大事）', '大题答题模板背诵（1个专题）', '马原原理背诵（每日2个原理）', '大题答题逻辑训练', '本周大题模考（1道）', '肖1000题错题重做', '休息'],
  ],
  'tang-chi': [
    ['方法论复习：中心思想题解题步骤', '阅读真题精练1篇（限时20min）', '逐句逻辑拆解（找中心句）', '出题人思维分析：每题4个选项', '阅读速度训练（7min→5min/篇）', '本周阅读错题分类整理', '休息（读英文外刊）'],
    ['例证题专题：识别例证+定位中心', '态度题专题：区分作者/他人态度', '推理题专题：同义替换识别', '词义题专题：上下文线索定位', '主旨题专题：篇章结构分析', '阅读题型综合模考', '休息'],
    ['真题溯源：每道错题在原文找依据', '生词本更新+好句积累', '阅读+翻译综合训练', '整套阅读（4篇连做，限时80min）', '本周方法总结+弱项突破', '全真模考（完整阅读部分）', '休息'],
  ],
  'li-yongle': [
    ['概念复述：不看书口述昨日定义', '高数：新章节视频+手推公式', '例题精解（每题手算，不跳步）', '对应习题：基础篇', '错题本：标注计算错误/概念不清', '本周概念框架默写', '休息'],
    ['线代：行列式/矩阵计算专项', '向量/线性方程组：概念+习题', '特征值/特征向量：手推性质', '线代真题分类精练', '计算能力专项（20min纯计算）', '线代知识框架整理', '休息'],
    ['概率：随机事件/分布函数', '期望/方差/极大似然估计', '概率真题分类精练', '近15年真题按知识点分类刷', '整套真题限时训练（3小时）', '错题本总复习+计算弱项突破', '休息'],
  ],
  'xiao-xiurong': [
    ['考纲知识点精读（马原/毛中特轮换）', '命题角度分析：这个考点怎么考', '对应1000题训练', '时政热点浏览（10分钟）', '错题归纳：命题陷阱标注', '本周选择题知识点默写', '休息'],
    ['真题选择题精练（近10年，分类）', '大题答题模板整理（按专题）', '马原原理背诵（每日2个）', '毛中特热点专题整理', '真题大题拆解：找采分点', '整套模拟选择题（限时）', '休息+肖八背诵'],
    [    '肖四肖八选择题刷到满分', '大题精准背诵（按专题，每日2h）', '时政热点专题突破', '大题答题模考（每日1道，手写）', '押题点查漏：还有哪个专题没背', '全真模拟（选择题+大题，限时）', '考前最后梳理：框架+押题'],
  ],
  // ===== 新导师任务模板 =====
  'wang-houxiong': [
    ['教材精读：逐段划重点+批注', '考点归纳：画本章考点地图', '典型例题精解（每题写完整过程）', '变式训练（1题变3题）', '错题诊断（标注错误类型）', '本周考点地图回顾+真题限时', '休息（看考点地图）'],
    ['实验题专题：原理分析+装置识别', '综合题专项：多知识点串联', '选择题提速训练（限时10题/15min）', '填空/简答规范训练', '本周实验题回顾+错题重做', '整套真题（按高考时间全真模拟）', '休息+错题本回顾'],
    ['教材回归：查漏补缺薄弱章节', '考点地图更新（标注掌握程度）', '高频考点深度精练', '易错点专项突破', '考前心理调整+考场策略训练', '考前最后梳理：考点地图+错题本', '考前一天休息调整'],
  ],
  'qu-yixian': [
    ['知识清单回顾+对应5年真题分类练', '真题深度分析（标注考点+解题思路）', '3年模拟题巩固训练', '错题整理+错因归类', '本周错题重做+高频考点统计', '整套真题限时（全真模拟）', '休息（知识清单浏览）'],
    ['语文/英语：阅读+作文专项真题训练', '数学：选填专项限时训练', '理综/文综：综合题分类真题训练', '答题规范训练（按高考评分标准）', '本周薄弱考点针对性强化', '整套真题第二次全真模拟', '休息+轻松复习'],
    ['高频考点深度精练（重点突破）', '模拟题最新卷训练', '考前押题卷练习', '错题本总复习', '答题时间分配策略训练', '考前最后一套真题保持手感', '考前休息+心态调整'],
  ],
  'tang-jiafeng': [
    ['昨日概念回顾+新课视频学习', '例题手算（每题自己算一遍）', '配套习题：基础篇', '计算专项训练（积分/求导）', '错题整理+错因分析', '本周知识点总结+计算专训', '休息'],
    ['高数：新章节+例题手算+习题', '线代：计算专项+矩阵运算', '概率：分布推导+期望计算', '复习前三章+配套习题强化篇', '真题分类训练（选择+填空）', '整套真题限时3小时+批改', '错题整理+弱项突破'],
    ['近15年真题分类精练（大题专项）', '计算能力冲刺训练', '模拟题限时训练', '错题三遍法：重做→分析→再练', '考前公式默写+计算训练', '考前一天轻松回顾公式', '休息'],
  ],
  'tuijie': [
    ['关键词回顾+马原新知识点学习', '选择题技巧训练（关键词定位）', '毛中特框架整理+热点关键词', '史纲时间线+口诀记忆', '思修快速过+选择专项', '整套选择题限时训练+分析', '休息（时政浏览）'],
    ['选择题错题重做+技巧总结', '分析题模板背诵（腿姐9页纸）', '马原原理关键词背诵', '毛中特热点专题整理', '本周关键词总复习', '整套选择+1道分析题手写', '休息+口诀复习'],
    ['时政热点速记（国内外大事）', '分析题答题训练（每日1道手写）', '考前冲刺背诵（9页纸循环）', '选择题最后查漏', '考前考场策略：时间分配+答题顺序', '考前一天轻松回顾关键词', '休息'],
  ],
  'wanwei': [
    ['晨读：语文古诗词+英语单词', '语文：基础知识梳理+阅读训练', '数学：基础概念+公式推导+习题', '英语：语法专项+完形填空', '物理/化学：基础概念+典型例题', '全真模拟（按中考时间）', '休息+轻松复习'],
    ['数学：专题突破（函数/几何轮换）', '英语：阅读+作文专项训练', '语文：作文素材积累+仿写', '物理：实验题+计算题专项', '化学：方程式+实验题专项', '政史：知识框架+背诵+练习', '休息'],
    ['压轴题拆解训练（数理化）', '错题本分类复习', '体育中考备考训练', '考前心态调整+考试策略', '本地真题考前模拟', '考前最后梳理：基础+错题', '考前休息+心态放松'],
  ],
  'future-edu': [
    ['选择题：公共基础知识学习', '上机操作：Word专项练习（1套）', '操作步骤复盘+易错点记录', 'Excel专项练习（1套）', 'PPT专项练习（1套）', '全真模拟（考试系统限时）', '休息+知识回顾'],
    ['选择题：数据结构/算法刷题', 'WPS/Office综合操作题', '编程题：C/Python/Java基础练习', '操作步骤标准化整理', '本周错题回顾+弱项操作重练', '全真模拟（第二次）', '休息'],
    ['题库选择题系统刷题', '操作题限时训练（提速）', '模拟考试系统冲刺', '操作题常见陷阱总结', '考前全流程模拟', '考前操作题最后练习', '考前休息'],
  ],
};

export default function PlanConfigPage() {
  const navigate = useNavigate();
  const { selectedMentor: mentor, selectedExam: exam, planConfig, setPlanConfig, setGeneratedPlan } = usePlanContext();
  const { token } = useAuth();
  const [saving, setSaving] = useState(false);

  if (!mentor || !exam) {
    return (
      <div className="text-center py-20 text-slate-400">
        缺少导师或考试信息，请重新选择。
        <button
          onClick={() => navigate('/mentor')}
          className="ml-2 text-blue-600 underline"
        >
          去选择导师
        </button>
      </div>
    );
  }

  const updateField = (field: string, value: unknown) => {
    setPlanConfig({ ...planConfig, [field]: value });
  };

  const durationMap: Record<string, number> = { '1month': 1, '2months': 2, '3months': 3, '4months': 4, '6months': 6, '9months': 9, '12months': 12 };
  const months =
    planConfig.planDuration === 'custom'
      ? planConfig.customDuration || 1
      : durationMap[planConfig.planDuration || '3months'] || 3;
  const weeks = months * 4;
  const daysPerWeek = planConfig.studyDaysPerWeek || 6;
  const totalDays = weeks * daysPerWeek;
  const hoursMap: Record<string, number> = { '1-2': 2, '3-4': 4, '5-6': 6, '6+': 8 };
  const dailyH = hoursMap[planConfig.dailyHours || '3-4'] || 4;
  const totalHours = totalDays * dailyH;

  const stageNames = exam.stages ? Object.keys(exam.stages) : ['基础阶段', '强化阶段', '冲刺阶段'];
  const phaseColors = ['#3b82f6', '#f59e0b', '#ef4444'];

  const handleGenerate = async () => {
    const fullConfig = {
      mentorId: mentor.id,
      examId: exam.id,
      currentLevel: planConfig.currentLevel || 'intermediate',
      dailyHours: planConfig.dailyHours || '3-4',
      weakAreas: planConfig.weakAreas || [],
      targetScore: planConfig.targetScore || '',
      planDuration: planConfig.planDuration || '3months',
      customDuration: planConfig.customDuration,
      intensity: planConfig.intensity || 'standard',
      studyDaysPerWeek: planConfig.studyDaysPerWeek || 6,
      startDate:
        planConfig.startDate && planConfig.startDate.trim() !== ''
          ? planConfig.startDate
          : new Date().toISOString().split('T')[0],
    };

    const start = new Date(fullConfig.startDate);
    const end = new Date(start);
    end.setMonth(end.getMonth() + months);

    // 获取导师专属任务模板
    const mTasks = mentorDailyTasks[mentor.id] || [];
    const specialMethods = (mentor as any).planFeatures?.specialMethods || [];
    const teachingPhilosophy = (mentor as any).teachingPhilosophy || mentor.style.methodology;

    const phases = stageNames.map((name, i) => {
      const ratio = (exam.stages?.[name] as any)?.ratio ?? 1 / 3;
      const phaseWeeks = Math.max(1, Math.round(weeks * ratio));
      let startW = 1;
      for (let j = 0; j < i; j++) {
        const prevRatio = (exam.stages?.[stageNames[j]] as any)?.ratio ?? 1 / 3;
        startW += Math.max(1, Math.round(weeks * prevRatio));
      }
      const endW = i === stageNames.length - 1 ? weeks : startW + phaseWeeks - 1;

      return {
        name,
        startWeek: startW,
        endWeek: endW,
        focus: (exam.stages?.[name] as any)?.focus ?? '综合复习',
        weeks: Array.from({ length: Math.max(1, endW - startW + 1) }, (_, wIdx) => {
          const weekNum = startW + wIdx;
          const methodIdx = Math.floor(wIdx / 2) % Math.max(1, specialMethods.length);
          const weekMethod = specialMethods[methodIdx] || '';

          return {
            weekNumber: weekNum,
            phase: name,
            goal: `第${weekNum}周 · ${name} · ${(mentor as any).planFeatures?.emphasisAreas?.[wIdx % ((mentor as any).planFeatures?.emphasisAreas?.length || 1)] || '综合复习'}`,
            weekMethod,
            tasks: Array.from({ length: daysPerWeek }, (_, dIdx) => {
              const dayDate = new Date(start);
              dayDate.setDate(dayDate.getDate() + (weekNum - 1) * 7 + dIdx);
              // 从导师专属模板中取任务，循环使用
              const taskGroup = mTasks[dIdx % Math.max(1, mTasks.length)] || ['综合复习'];
              const dayTasks = taskGroup.map((content: string, tIdx: number) => {
                const slots = [
                  { slot: '早晨', duration: '0.5h' },
                  { slot: '上午', duration: '2h' },
                  { slot: '下午', duration: '1.5h' },
                  { slot: '晚间', duration: '1h' },
                ];
                return {
                  timeSlot: slots[tIdx % slots.length]?.slot || `时段${tIdx + 1}`,
                  taskType: tIdx === 0 ? '记忆/朗读' : tIdx === 1 ? '深度学习' : tIdx === 2 ? '练习/真题' : '复习/总结',
                  content,
                  duration: slots[tIdx % slots.length]?.duration || '1h',
                  tip: tIdx === 0 && weekMethod ? `📌 ${weekMethod}` : '',
                };
              });
              return {
                day: ['周一','周二','周三','周四','周五','周六','周日'][dIdx]?.slice(0,2) || `D${dIdx+1}`,
                date: `${dayDate.getMonth() + 1}/${dayDate.getDate()}`,
                tasks: dayTasks,
              };
            }),
          };
        }),
      };
    });

    const plan = {
      id: `plan-${Date.now()}`,
      config: fullConfig,
      mentor: mentor as Mentor,
      exam,
      generatedAt: new Date().toISOString(),
      startDate: fullConfig.startDate,
      endDate: end.toISOString().split('T')[0],
      totalWeeks: weeks,
      totalDays,
      totalHours,
      teachingPhilosophy,
      phases,
      resources: {
        textbooks: mentor.representativeWorks || [],
        exercises: exam.subjects.map((s: string) => `${s}真题集（近10年）`),
        mockExams: [`${mentor.name}推荐模拟卷`, `${exam.shortName}全真模拟题`],
        courses: (mentor.representativeWorks || []).map((w: string) => `📺 ${mentor.name}：${w}`),
        specialMethods: specialMethods.map((m: string, i: number) => `🔑 方法${i + 1}：${m}`),
      },
    };

    setSaving(true);
    try {
      if (token) {
        const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';
        await fetch(`${API_BASE}/api/plans`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            id: plan.id,
            mentorId: plan.mentor.id,
            examId: plan.exam.id,
            config: plan.config,
            planData: plan,
          }),
        });
      }
      setGeneratedPlan(plan);
      navigate('/plan');
    } catch (err) {
      console.error('保存计划失败:', err);
      setGeneratedPlan(plan);
      navigate('/plan');
    } finally {
      setSaving(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const startDateStr = planConfig.startDate && planConfig.startDate.trim() !== '' ? planConfig.startDate : today;
  let endDate = '';
  try {
    const d = new Date(startDateStr);
    d.setMonth(d.getMonth() + months);
    endDate = d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    endDate = '日期计算错误';
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3">
        <div className={cardClass}>
          <h3 className="text-lg font-bold text-slate-800 mb-5">定制你的学习计划</h3>
          <div className="space-y-5">
            <div>
              <label className={labelClass}>当前水平</label>
              <select
                className={inputClass}
                value={planConfig.currentLevel || 'intermediate'}
                onChange={(e) => updateField('currentLevel', e.target.value)}
              >
                {LEVEL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <p className={helpClass}>评估你目前的知识掌握程度</p>
            </div>
            <div>
              <label className={labelClass}>每日学习时长</label>
              <select
                className={inputClass}
                value={planConfig.dailyHours || '3-4'}
                onChange={(e) => updateField('dailyHours', e.target.value)}
              >
                {HOURS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <p className={helpClass}>每天可以投入的学习时间</p>
            </div>
            <div>
              <label className={labelClass}>计划总时长</label>
              <div className="flex flex-wrap gap-2">
                {DURATION_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    onClick={() => updateField('planDuration', o.value)}
                    className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                      (planConfig.planDuration || '3months') === o.value
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-blue-300 hover:text-blue-600'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
              {(planConfig.planDuration || '3months') === 'custom' && (
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={planConfig.customDuration || 1}
                    onChange={(e) => updateField('customDuration', Math.max(1, Math.min(24, parseInt(e.target.value) || 1)))}
                    className="w-20 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center"
                    placeholder="月数"
                  />
                  <span className="text-sm text-slate-500">个月（1-24个月任意设定）</span>
                </div>
              )}
              <p className={helpClass}>选择备考周期</p>
            </div>
            <div>
              <label className={labelClass}>学习强度</label>
              <select
                className={inputClass}
                value={planConfig.intensity || 'standard'}
                onChange={(e) => updateField('intensity', e.target.value)}
              >
                {INTENSITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>每周学习天数</label>
              <select
                className={inputClass}
                value={planConfig.studyDaysPerWeek || 6}
                onChange={(e) => updateField('studyDaysPerWeek', Number(e.target.value))}
              >
                {DAYS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>开始日期</label>
              <input
                type="date"
                className={inputClass}
                value={startDateStr}
                min={today}
                onChange={(e) => updateField('startDate', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>目标分数（可选）</label>
              <input
                type="text"
                placeholder="如：英语一 70+ 或 行测75申论70"
                value={planConfig.targetScore || ''}
                onChange={(e) => updateField('targetScore', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="border-t border-slate-200 my-5" />

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/exam')}
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              返回上一步
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={saving}
              className="flex-1 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
            >
              {saving ? '⏳ 生成中...' : '🎯 生成学习计划'}
            </button>
          </div>
        </div>
      </div>

      {/* 右侧实时预览 */}
      <div className="lg:col-span-2">
        <div className={cardClass}>
          <h3 className="text-lg font-bold text-slate-800 mb-4">📊 计划预览</h3>
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
              {mentor.name}
            </span>
            <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700">
              {exam.shortName || exam.name}
            </span>
          </div>
          <div className="border-t border-slate-200 my-3" />
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-blue-600">{months}</div>
              <div className="text-xs text-slate-500">计划月数</div>
            </div>
            <div className="bg-amber-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-amber-600">{totalDays}</div>
              <div className="text-xs text-slate-500">学习天数</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-green-600">{totalHours}</div>
              <div className="text-xs text-slate-500">总学时</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-purple-600">{dailyH}h/天</div>
              <div className="text-xs text-slate-500">日均学时</div>
            </div>
          </div>
          <div className="border-t border-slate-200 my-3" />
          <div>
            <p className="text-sm font-medium text-slate-600 mb-3">阶段划分</p>
            <div className="space-y-3">
              {stageNames.map((phaseName, i) => {
                const ratio = (exam.stages?.[phaseName] as any)?.ratio ?? 1 / 3;
                const phaseWeeks = Math.max(1, Math.round(weeks * ratio));
                let startW = 1;
                for (let j = 0; j < i; j++) {
                  const prevRatio = (exam.stages?.[stageNames[j]] as any)?.ratio ?? 1 / 3;
                  startW += Math.max(1, Math.round(weeks * prevRatio));
                }
                return (
                  <div key={phaseName} className="flex items-start gap-3">
                    <div
                      className="w-1.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: phaseColors[i] || '#6366f1', height: '48px' }}
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-700">{phaseName}</span>
                        <span className="text-xs text-slate-400">
                          第{startW}-{startW + phaseWeeks - 1}周
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{(exam.stages?.[phaseName] as any)?.focus ?? '综合复习'}</p>
                      <div className="mt-1 bg-slate-100 rounded-full h-1.5 w-full">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(5, Math.round((phaseWeeks / weeks) * 100))}%`,
                            backgroundColor: phaseColors[i] || '#6366f1',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="border-t border-slate-200 my-3" />
          <div className="text-center">
            <p className="text-xs text-slate-400">预计完成日期</p>
            <p className="text-sm font-medium text-slate-700">{endDate}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
