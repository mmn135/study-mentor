import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const inputClass =
  'w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white';
const labelClass = 'block text-sm font-medium text-slate-700 mb-1.5';
const btnClass =
  'w-full py-2.5 rounded-lg text-sm font-medium transition-colors';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, user } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    navigate('/', { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('两次密码不一致');
      return;
    }
    if (password.length < 6) {
      setError('密码至少6位');
      return;
    }

    setLoading(true);
    try {
      await register(username, email, password);
      navigate('/', { replace: true });
    } catch (err: any) {
      setError(err.message || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 px-4">
      <div className="bg-white rounded-xl border border-slate-200 p-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-1 text-center">注册</h2>
        <p className="text-sm text-slate-500 mb-6 text-center">创建账号，保存你的学习计划</p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>用户名</label>
            <input
              type="text"
              required
              className={inputClass}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入用户名"
              minLength={2}
            />
          </div>
          <div>
            <label className={labelClass}>邮箱</label>
            <input
              type="email"
              required
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="请输入邮箱"
            />
          </div>
          <div>
            <label className={labelClass}>密码</label>
            <input
              type="password"
              required
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码（至少6位）"
              minLength={6}
            />
          </div>
          <div>
            <label className={labelClass}>确认密码</label>
            <input
              type="password"
              required
              className={inputClass}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="请再次输入密码"
              minLength={6}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className={`${btnClass} bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50`}
          >
            {loading ? '注册中...' : '注册'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-4">
          已有账号？{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="text-primary-600 hover:underline font-medium"
          >
            去登录
          </button>
        </p>
      </div>
    </div>
  );
}
