import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { StudyPlan } from '../types';

interface LocalPlan {
  id: string;
  name?: string;
  mentor_id: string;
  exam_id: string;
  config: any;
  plan_data: StudyPlan;
  created_at: string;
}

function getStorageKey(username: string) {
  return `study_plans_${username}`;
}

export default function MyPlansPage() {
  const navigate = useNavigate();
  const { user, isDemo } = useAuth();
  const [plans, setPlans] = useState<LocalPlan[]>([]);
  useEffect(() => {
    if (!user) return;
    const storageKey = getStorageKey(user.username);
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setPlans(JSON.parse(saved));
      } catch (e) {
        console.error('读取计划失败:', e);
      }
    }
  }, [user]);

  const savePlans = (newPlans: LocalPlan[]) => {
    if (!user) return;
    setPlans(newPlans);
    localStorage.setItem(getStorageKey(user.username), JSON.stringify(newPlans));
  };

  const handleDelete = (id: string) => {
    if (!confirm('确定删除此计划？')) return;
    const newPlans = plans.filter((p) => p.id !== id);
    savePlans(newPlans);
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  if (!user) {
    return (
      <div className="text-center py-16">
        <div className="text-4xl mb-4">🔐</div>
        <p className="text-slate-600 text-base font-medium mb-2">请先登录</p>
        <p className="text-slate-400 text-sm mb-6">登录后即可查看和管理您保存的学习计划</p>
        <div className="flex justify-center gap-3">
          <button onClick={() => navigate('/login')} className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
            登录
          </button>
          <button onClick={() => navigate('/register')} className="px-6 py-2.5 rounded-lg border border-blue-200 text-blue-600 text-sm font-medium hover:bg-blue-50 transition-colors">
            注册
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800">📂 我的计划</h2>
          <p className="text-sm text-slate-500 mt-1">
            所有你生成的备考计划
            {isDemo && <span className="text-amber-600 ml-2">（演示模式，数据保存在浏览器本地）</span>}
          </p>
        </div>
        <button
          onClick={() => navigate('/mentor')}
          className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          + 新建计划
        </button>
      </div>

      {plans.length === 0 && (
        <div className="text-center py-16">
          <div className="text-4xl mb-4">📭</div>
          <p className="text-slate-500 mb-4">还没有生成任何计划</p>
          <button
            onClick={() => navigate('/mentor')}
            className="px-6 py-2.5 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors"
          >
            去制定第一个计划
          </button>
        </div>
      )}

      {plans.length > 0 && (
        <div className="space-y-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600 text-lg">
                  📚
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    {plan.name || `${plan.plan_data?.mentor?.name || plan.mentor_id} · ${plan.plan_data?.exam?.shortName || plan.exam_id}`}
                  </p>
                  <p className="text-xs text-slate-400">{formatDate(plan.created_at)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate(`/plan?planId=${plan.id}`)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-primary-600 border border-primary-200 hover:bg-primary-50 transition-colors"
                >
                  查看
                </button>
                <button
                  onClick={() => handleDelete(plan.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-500 border border-red-200 hover:bg-red-50 transition-colors"
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
