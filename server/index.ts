import express from 'express';
import cors from 'cors';
import db from './db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 3001;
const JWT_SECRET = 'study-mentor-secret-key-2026'; // 生产环境应放在环境变量

app.use(cors());
app.use(express.json());

// JWT 认证中间件
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, error: '需要登录' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ success: false, error: '登录已过期' });
    }
    req.user = user;
    next();
  });
}

// 用户注册
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ success: false, error: '请填写所有字段' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, error: '密码至少6位' });
    }

    // 检查用户是否已存在
    const existing = db.prepare('SELECT id FROM users WHERE email = ? OR username = ?').get(email, username);
    if (existing) {
      return res.status(400).json({ success: false, error: '用户已存在' });
    }

    // 加密密码
    const passwordHash = await bcrypt.hash(password, 10);

    // 创建用户
    const result = db.prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)').run(
      username,
      email,
      passwordHash
    );

    // 生成 JWT
    const token = jwt.sign(
      { userId: result.lastInsertRowid, username, email },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: result.lastInsertRowid,
        username,
        email,
      },
    });
  } catch (error) {
    console.error('注册失败:', error);
    res.status(500).json({ success: false, error: '注册失败' });
  }
});

// 用户登录
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: '请填写所有字段' });
    }

    // 查找用户
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    if (!user) {
      return res.status(400).json({ success: false, error: '用户不存在' });
    }

    // 验证密码
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(400).json({ success: false, error: '密码错误' });
    }

    // 生成 JWT
    const token = jwt.sign(
      { userId: user.id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('登录失败:', error);
    res.status(500).json({ success: false, error: '登录失败' });
  }
});

// 获取当前用户信息
app.get('/api/auth/me', authenticateToken, (req: any, res) => {
  try {
    const user = db.prepare('SELECT id, username, email, created_at FROM users WHERE id = ?').get(req.user.userId) as any;
    if (!user) {
      return res.status(404).json({ success: false, error: '用户不存在' });
    }
    res.json({ success: true, user });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({ success: false, error: '获取用户信息失败' });
  }
});

// 保存计划（需要登录）
app.post('/api/plans', authenticateToken, (req: any, res) => {
  try {
    const { id, mentorId, examId, config, planData } = req.body;
    const userId = req.user.userId;

    const stmt = db.prepare(
      'INSERT OR REPLACE INTO plans (id, user_id, mentor_id, exam_id, config, plan_data) VALUES (?, ?, ?, ?, ?, ?)'
    );
    stmt.run(id, userId, mentorId, examId, JSON.stringify(config), JSON.stringify(planData));

    // 同时记录到历史
    db.prepare(
      'INSERT INTO user_history (user_id, mentor_id, exam_id, config) VALUES (?, ?, ?, ?)'
    ).run(userId, mentorId, examId, JSON.stringify(config));

    res.json({ success: true, id });
  } catch (error) {
    console.error('保存计划失败:', error);
    res.status(500).json({ success: false, error: '保存计划失败' });
  }
});

// 获取用户的计划列表（需要登录）
app.get('/api/plans', authenticateToken, (req: any, res) => {
  try {
    const userId = req.user.userId;
    const plans = db
      .prepare('SELECT id, mentor_id, exam_id, created_at FROM plans WHERE user_id = ? ORDER BY created_at DESC')
      .all(userId) as Array<any>;

    res.json({ success: true, plans });
  } catch (error) {
    console.error('获取计划列表失败:', error);
    res.status(500).json({ success: false, error: '获取计划列表失败' });
  }
});

// 获取单个计划（需要登录）
app.get('/api/plans/:id', authenticateToken, (req: any, res) => {
  try {
    const userId = req.user.userId;
    const plan = db.prepare('SELECT * FROM plans WHERE id = ? AND user_id = ?').get(req.params.id, userId) as any;

    if (!plan) {
      return res.status(404).json({ success: false, error: '计划不存在' });
    }

    res.json({
      success: true,
      plan: {
        ...plan,
        config: JSON.parse(plan.config),
        plan_data: JSON.parse(plan.plan_data),
      },
    });
  } catch (error) {
    console.error('获取计划失败:', error);
    res.status(500).json({ success: false, error: '获取计划失败' });
  }
});

// 删除计划（需要登录）
app.delete('/api/plans/:id', authenticateToken, (req: any, res) => {
  try {
    const userId = req.user.userId;
    const result = db.prepare('DELETE FROM plans WHERE id = ? AND user_id = ?').run(req.params.id, userId);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: '计划不存在' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('删除计划失败:', error);
    res.status(500).json({ success: false, error: '删除计划失败' });
  }
});

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`学习导师计划 API 服务已启动: http://localhost:${PORT}`);
});
