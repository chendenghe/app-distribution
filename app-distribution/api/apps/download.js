// 处理APP下载
import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: '只允许GET请求' });
  }

  const { id, password, countOnly } = req.query;

  try {
    const app = await kv.hgetall(`app:${id}`);
    if (!app) {
      return res.status(404).json({ error: '应用不存在' });
    }

    // 如果是仅统计下载次数
    if (countOnly === 'true') {
      await kv.hincrby(`app:${id}`, 'downloadCount', 1);
      return res.status(200).json({ success: true });
    }

    // 检查密码
    if (app.requiresPassword) {
      if (!password || password !== app.downloadPassword) {
        return res.status(403).json({ error: '下载密码错误' });
      }
    }

    // 更新下载计数
    await kv.hincrby(`app:${id}`, 'downloadCount', 1);

    // 重定向到OSS下载地址
    const downloadUrl = `https://${process.env.OSS_BUCKET_NAME}.${process.env.OSS_REGION}.aliyuncs.com/${app.fileKey}`;
    
    res.redirect(302, downloadUrl);

  } catch (error) {
    console.error('下载处理出错:', error);
    res.status(500).json({ error: '下载失败' });
  }
}