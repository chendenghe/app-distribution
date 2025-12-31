// 获取APP列表
import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: '只允许GET请求' });
  }

  try {
    // 获取所有APP ID
    const appIds = await kv.lrange('apps', 0, -1);
    
    // 获取每个APP的详细信息
    const apps = [];
    for (const appId of appIds) {
      const app = await kv.hgetall(`app:${appId}`);
      if (app) {
        // 隐藏敏感信息
        const { downloadPassword, ...safeApp } = app;
        apps.push(safeApp);
      }
    }

    // 按上传时间排序
    apps.sort((a, b) => new Date(b.uploadTime) - new Date(a.uploadTime));

    res.status(200).json(apps);

  } catch (error) {
    console.error('获取APP列表出错:', error);
    res.status(500).json([]);
  }
}