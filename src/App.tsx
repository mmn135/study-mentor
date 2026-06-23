import { Routes, Route, Navigate } from 'react-router-dom';
import { PlanProvider, usePlanContext } from './context/PlanContext';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import MentorSelectPage from './pages/MentorSelectPage';
import ExamSelectPage from './pages/ExamSelectPage';
import PlanConfigPage from './pages/PlanConfigPage';
import PlanViewPage from './pages/PlanViewPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MyPlansPage from './pages/MyPlansPage';

export default function App() {
  return (
    <AuthProvider>
      <PlanProvider>
        <div className="min-h-screen bg-slate-50">
          <Header />
          <main className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6 overflow-hidden">
            <Routes>
              {/* 用户系统 */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* 首页 */}
              <Route path="/" element={<HomePage />} />

              {/* 选择导师 */}
              <Route path="/mentor" element={<MentorSelectPage />} />

              {/* 选择考试 — 需要已选导师 */}
              <Route
                path="/exam"
                element={
                  <ExamGuard>
                    <ExamSelectPage />
                  </ExamGuard>
                }
              />

              {/* 定制计划 — 需要已选导师+考试 */}
              <Route
                path="/config"
                element={
                  <ConfigGuard>
                    <PlanConfigPage />
                  </ConfigGuard>
                }
              />

              {/* 查看计划 — 支持从上下文或 localStorage 加载 */}
              <Route
                path="/plan"
                element={<PlanViewPage />}
              />

              {/* 未知路径 → 首页 */}
              <Route path="*" element={<Navigate to="/" replace />} />

              {/* 我的计划 */}
              <Route path="/my-plans" element={<MyPlansPage />} />
            </Routes>
          </main>
        </div>
      </PlanProvider>
    </AuthProvider>
  );
}

/** 考试页守卫：未选导师 → 去选导师 */
function ExamGuard({ children }: { children: React.ReactNode }) {
  const { selectedMentor } = usePlanContext();
  if (!selectedMentor) {
    return <Navigate to="/mentor" replace />;
  }
  return <>{children}</>;
}

/** 配置页守卫：未选导师或考试 → 去对应前置页 */
function ConfigGuard({ children }: { children: React.ReactNode }) {
  const { selectedMentor, selectedExam } = usePlanContext();
  if (!selectedMentor) {
    return <Navigate to="/mentor" replace />;
  }
  if (!selectedExam) {
    return <Navigate to="/exam" replace />;
  }
  return <>{children}</>;
}

