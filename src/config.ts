export const API_BASE = '/api';
export const APP_TITLE = '学习导师计划';
export const APP_SUBTITLE = '选择你的学习导师，定制专属备考计划';

export const LEVEL_OPTIONS = [
  { value: 'beginner', label: '基础薄弱（刚开始准备）' },
  { value: 'intermediate', label: '中等水平（有一定基础）' },
  { value: 'advanced', label: '较好（系统学习过）' },
  { value: 'excellent', label: '优秀（只需冲刺强化）' },
];

export const HOURS_OPTIONS = [
  { value: '1-2', label: '1-2 小时（碎片时间）' },
  { value: '3-4', label: '3-4 小时（标准备考）' },
  { value: '5-6', label: '5-6 小时（高强度）' },
  { value: '6+', label: '6 小时以上（全职备考）' },
];

export const DURATION_OPTIONS = [
  { value: '1month', label: '1 个月' },
  { value: '2months', label: '2 个月' },
  { value: '3months', label: '3 个月（推荐）' },
  { value: '4months', label: '4 个月' },
  { value: '6months', label: '6 个月' },
  { value: '9months', label: '9 个月' },
  { value: '12months', label: '12 个月' },
  { value: 'custom', label: '自定义月数' },
];

export const INTENSITY_OPTIONS = [
  { value: 'light', label: '轻松型（每天2h，劳逸结合）' },
  { value: 'standard', label: '标准型（每天4h，稳步推进）' },
  { value: 'intensive', label: '高强度型（每天6h+，全力以赴）' },
];

export const DAYS_OPTIONS = [
  { value: 5, label: '5 天（周一至周五）' },
  { value: 6, label: '6 天（休息一天）' },
  { value: 7, label: '7 天（全周无休）' },
];

export const PHASE_COLORS: Record<string, string> = {
  '基础期': '#3b82f6',
  '基础夯实期': '#3b82f6',
  '强化期': '#f59e0b',
  '强化提升期': '#f59e0b',
  '冲刺期': '#ef4444',
  '冲刺模考期': '#ef4444',
};
