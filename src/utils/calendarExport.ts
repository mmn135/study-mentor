import type { StudyPlan, WeeklyPlan, DailyTask } from '../types';

/** 星期几映射 */
const WEEKDAY_MAP: Record<string, string> = {
  '周一': 'MO', '周二': 'TU', '周三': 'WE', '周四': 'TH',
  '周五': 'FR', '周六': 'SA', '周日': 'SU',
};

/** 时间段 → 小时 */
const TIME_SLOT_HOUR: Record<string, number> = {
  '早上': 7, '早晨': 7, '上午': 9, '中午': 12,
  '下午': 14, '傍晚': 18, '晚上': 19, '夜间': 21,
  '全天': 8,
};

function guessHour(timeSlot: string): number {
  for (const [key, h] of Object.entries(TIME_SLOT_HOUR)) {
    if (timeSlot.includes(key)) return h;
  }
  return 9; // 默认上午9点
}

/** 获取中文月份名 */
const MONTH_NAMES = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];

/** 格式化日期为 iCal 格式: YYYYMMDD */
function toCalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

/** 格式化日期+时间为 iCal 格式: YYYYMMDDTHHMMSS */
function toCalDateTime(d: Date, hour: number): string {
  const date = toCalDate(d);
  const h = String(hour).padStart(2, '0');
  return `${date}T${h}0000`;
}

/** 转义 iCal 文本 */
function escapeText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/** 根据第N周和计划开始日期，计算该周的实际开始日期 */
function getWeekStartDate(planStartDate: Date, weekNumber: number): Date {
  const d = new Date(planStartDate);
  d.setDate(d.getDate() + (weekNumber - 1) * 7);
  return d;
}

/** 根据"周一"等获取该周的具体日期 */
function getDayDate(weekStartDate: Date, dayLabel: string): Date {
  const keys = Object.keys(WEEKDAY_MAP);
  const idx = keys.indexOf(dayLabel);
  const d = new Date(weekStartDate);
  if (idx >= 0) {
    d.setDate(d.getDate() + idx);
  }
  return d;
}

/** 根据任务内容生成更友好的摘要 */
function makeSummary(taskType: string, content: string): string {
  const shortContent = content.length > 30 ? content.slice(0, 30) + '...' : content;
  return `📚 ${taskType}: ${shortContent}`;
}

export function generateICS(plan: StudyPlan): string {
  const lines: string[] = [];
  const now = new Date();

  // 估算计划开始日期：默认从下周一或明天开始
  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0);
  // 调整到最近的下周一
  const dayOfWeek = startDate.getDay();
  const daysUntilMonday = dayOfWeek === 1 ? 0 : (8 - dayOfWeek) % 7;
  startDate.setDate(startDate.getDate() + daysUntilMonday);
  if (daysUntilMonday === 0 && now.getHours() > 12) {
    startDate.setDate(startDate.getDate() + 7); // 如果已经过了周一中午，跳到下周一
  }

  lines.push('BEGIN:VCALENDAR');
  lines.push('VERSION:2.0');
  lines.push('PRODID:-//StudyMentor//CN');
  lines.push('CALSCALE:GREGORIAN');
  lines.push('METHOD:PUBLISH');
  lines.push(`X-WR-CALNAME:学习计划 - ${plan.mentor?.name || ''} ${plan.exam?.shortName || ''}`);
  lines.push('X-WR-CALDESC:学习导师计划自动生成');
  lines.push('X-WR-TIMEZONE:Asia/Shanghai');
  lines.push('BEGIN:VTIMEZONE');
  lines.push('TZID:Asia/Shanghai');
  lines.push('BEGIN:STANDARD');
  lines.push('TZOFFSETFROM:+0800');
  lines.push('TZOFFSETTO:+0800');
  lines.push('TZNAME:CST');
  lines.push('DTSTART:19700101T000000');
  lines.push('END:STANDARD');
  lines.push('END:VTIMEZONE');

  let eventCounter = 0;

  // 收集所有阶段的所有周
  const allWeeks: WeeklyPlan[] = [];
  for (const phase of plan.phases) {
    for (const week of phase.weeks) {
      allWeeks.push(week);
    }
  }

  for (const week of allWeeks) {
    const weekStart = getWeekStartDate(startDate, week.weekNumber);

    for (const day of week.tasks) {
      const dayDate = getDayDate(weekStart, day.day);
      if (dayDate < now) continue; // 跳过过去的日期（可选）

      // 为每天的每个任务时段创建事件
      for (const task of day.tasks) {
        eventCounter++;
        const uid = `study-${week.weekNumber}-${day.day}-${eventCounter}@studytutor.app`;
        const hour = guessHour(task.timeSlot);
        const dtStart = toCalDateTime(dayDate, hour);
        // 默认1小时
        const endDate = new Date(dayDate);
        endDate.setHours(hour + 1);
        const dtEnd = toCalDateTime(endDate, hour + 1);

        const summary = makeSummary(task.taskType, task.content);
        const description = [
          `📋 任务类型: ${task.taskType}`,
          `⏰ 时间段: ${task.timeSlot}`,
          `🕐 预计时长: ${task.duration}`,
          task.tip ? `💡 提示: ${task.tip}` : '',
          '',
          `📖 ${plan.mentor?.name || '导师'} · ${plan.exam?.shortName || ''}`,
          `第${week.weekNumber}周 · ${week.phase || ''}`,
        ].filter(Boolean).join('\\n');

        lines.push('BEGIN:VEVENT');
        lines.push(`UID:${uid}`);
        lines.push(`DTSTART;TZID=Asia/Shanghai:${dtStart}`);
        lines.push(`DTEND;TZID=Asia/Shanghai:${dtEnd}`);
        lines.push(`SUMMARY:${escapeText(summary)}`);
        lines.push(`DESCRIPTION:${escapeText(description)}`);
        lines.push('BEGIN:VALARM');
        lines.push('TRIGGER:-PT30M');
        lines.push('ACTION:DISPLAY');
        lines.push(`DESCRIPTION:${escapeText(summary)}`);
        lines.push('END:VALARM');
        lines.push('END:VEVENT');
      }
    }
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/** 触发下载 .ics 文件 */
export function downloadICS(plan: StudyPlan) {
  const content = generateICS(plan);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `学习计划_${plan.exam?.shortName || ''}_${plan.mentor?.name || ''}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
