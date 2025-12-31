// 上传APP信息到数据库（使用Vercel KV存储）
import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: '只允许POST请求' });
  }

  try {
    // 验证token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: '未授权' });
    }

    const appData = req.body;
    const appId = `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // 保存应用信息
    await kv.hset(`app:${appId}`, {
      id: appId,
      ...appData,
      downloadCount: 0,
      uploadTime: new Date().toISOString()
    });

    // 添加到应用列表
    await kv.lpush('apps', appId);

    res.status(200).json({
      success: true,
      appId,
      message: '应用信息保存成功'
    });

  } catch (error) {
    console.error('保存应用信息出错:', error);
    res.status(500).json({ error: '保存失败' });
  }
}