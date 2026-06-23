import { useLocation, useNavigate } from 'react-router-dom';
import { usePlanContext } from '../context/PlanContext';
import { useAuth } from '../context/AuthContext';
import { APP_TITLE } from '../config';

const PATH_STEP_MAP: Record<string, number> = {
  '/mentor': 0,
  '/exam': 1,
  '/config': 2,
};

const STEP_LABELS = ['选择导师', '选择考试', '定制计划'];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { selectedMentor, selectedExam } = usePlanContext();
  const { user, logout } = useAuth();

  const currentPath = location.pathname;
  const showSteps = currentPath in PATH_STEP_MAP;
  const currentIdx = PATH_STEP_MAP[currentPath] ?? -1;

  const handleBack = () => {
    if (currentPath === '/mentor') {
      navigate('/');
    } else if (currentPath === '/exam') {
      navigate('/mentor');
    } else if (currentPath === '/config') {
      navigate('/exam');
    } else if (currentPath === '/plan') {
      navigate('/config');
    }
  };

  const handleHome = () => {
    navigate('/');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 no-print">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          {currentPath !== '/' && (
            <button
              onClick={handleBack}
              className="w-7 h-7 sm:w-8 sm:h-8 flex-shrink-0 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
              title="返回"
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          )}
          <div className="flex items-center gap-1.5 sm:gap-2 cursor-pointer min-w-0" onClick={handleHome}>
            <span className="text-xl sm:text-2xl">📚</span>
            <span className="text-sm sm:text-lg font-bold text-primary-700 truncate">{APP_TITLE}</span>
          </div>
          {/* 选中状态下的小标签 — 移动端只显示姓名 */}
          {selectedMentor && (
            <span className="hidden xs:inline-flex sm:hidden items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-primary-50 text-primary-700 truncate max-w-[60px]">
              {selectedMentor.name}
            </span>
          )}
          {selectedMentor && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-primary-50 text-primary-700 max-w-[160px] truncate">
              {selectedMentor.name} · {selectedMentor.title}
            </span>
          )}
          {selectedExam && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700">
              {selectedExam.shortName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {user ? (
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => navigate('/my-plans')}
                className="text-xs sm:text-sm text-slate-600 hover:text-primary-600 transition-colors"
                title="我的计划"
              >
                📂 <span className="hidden sm:inline">我的计划</span>
              </button>
              <span className="text-xs text-slate-600 hidden sm:inline">{user.username}</span>
              <button
                onClick={logout}
                className="text-[10px] sm:text-xs text-slate-400 hover:text-slate-600 transition-colors"
                title="退出登录"
              >
                退出
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={() => navigate('/login')}
                className="text-xs sm:text-sm text-slate-600 hover:text-primary-600 transition-colors"
              >
                登录
              </button>
              <button
                onClick={() => navigate('/register')}
                className="text-xs sm:text-sm bg-primary-600 text-white px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg hover:bg-primary-700 transition-colors"
              >
                注册
              </button>
            </>
          )}
          {currentPath !== '/' && (
            <button
              onClick={handleHome}
              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
              title="返回首页"
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <path d="M3 8L10 3L17 8V17H12V12H8V17H3V8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* 步骤指示器 — 移动端缩小 */}
      {showSteps && (
        <div className="max-w-6xl mx-auto px-3 sm:px-4 pb-2 sm:pb-3">
          <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs">
            {STEP_LABELS.map((label, i) => (
              <div key={label} className="flex items-center gap-1 sm:gap-2">
                <div
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-medium ${
                    i < currentIdx
                      ? 'bg-primary-600 text-white'
                      : i === currentIdx
                      ? 'bg-primary-100 text-primary-700 border border-primary-600'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {i < currentIdx ? '✓' : i + 1}
                </div>
                <span
                  className={`${i <= currentIdx ? 'text-slate-700 font-medium' : 'text-slate-400'}`}
                >
                  {label}
                </span>
                {i < STEP_LABELS.length - 1 && <div className="w-4 sm:w-8 h-px bg-slate-300" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
