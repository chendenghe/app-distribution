// 管理员登录API
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'; // 生产环境请修改
const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret-key-change-this';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: '只允许POST请求' });
  }

  try {
    const { password } = req.body;

    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: '密码错误' });
    }

    // 生成简单的token（生产环境使用JWT）
    const token = Buffer.from(`${Date.now()}:${password}`).toString('base64');
    
    res.status(200).json({
      success: true,
      token,
      user: { name: '管理员' }
    });

  } catch (error) {
    console.error('登录出错:', error);
    res.status(500).json({ error: '登录失败' });
  }
}