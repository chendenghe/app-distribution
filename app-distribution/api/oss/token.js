// 生成阿里云OSS上传凭证
import crypto from 'crypto';
import OSS from 'ali-oss';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: '只允许GET请求' });
  }

  try {
    // 验证token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: '未授权' });
    }

    const {
      OSS_REGION,
      OSS_ACCESS_KEY_ID,
      OSS_ACCESS_KEY_SECRET,
      OSS_BUCKET_NAME
    } = process.env;

    if (!OSS_REGION || !OSS_ACCESS_KEY_ID || !OSS_ACCESS_KEY_SECRET || !OSS_BUCKET_NAME) {
      throw new Error('OSS配置不完整');
    }

    // 生成唯一的文件名
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 8);
    const fileName = `apps/${timestamp}_${random}`;

    // 创建OSS客户端
    const client = new OSS({
      region: OSS_REGION,
      accessKeyId: OSS_ACCESS_KEY_ID,
      accessKeySecret: OSS_ACCESS_KEY_SECRET,
      bucket: OSS_BUCKET_NAME,
      secure: true
    });

    // 生成上传URL（有效时间1小时）
    const uploadUrl = client.signatureUrl(fileName, {
      method: 'PUT',
      expires: 3600,
      contentType: 'application/octet-stream'
    });

    // 返回上传信息
    res.status(200).json({
      success: true,
      uploadUrl,
      fileName,
      expires: 3600
    });

  } catch (error) {
    console.error('生成OSS凭证出错:', error);
    res.status(500).json({ error: '生成上传凭证失败' });
  }
}