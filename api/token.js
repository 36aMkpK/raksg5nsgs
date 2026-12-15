const tokenModule = require('../lib/proxy-token.cjs');

const { encryptUrl, isAllowedHost } = tokenModule;

function corsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
}

module.exports = async function handler(req, res) {
  corsHeaders(res);

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  }

  const rawUrl = body && typeof body.url === 'string' ? body.url.trim() : '';
  if (!rawUrl || rawUrl.length > 12000) {
    return res.status(400).json({ error: 'URL is missing or too long' });
  }

  let target;
  try {
    target = new URL(rawUrl);
  } catch {
    return res.status(400).json({ error: 'Invalid URL' });
  }

  if (!['http:', 'https:'].includes(target.protocol) || target.username || target.password) {
    return res.status(400).json({ error: 'Only credential-free HTTP/HTTPS URLs are supported' });
  }
  if (!isAllowedHost(target.hostname)) {
    return res.status(403).json({ error: 'Host is not allowed or is private/local' });
  }

  try {
    return res.status(200).json({ token: encryptUrl(target.toString()) });
  } catch (error) {
    if (error && error.code === 'TOKEN_SECRET_NOT_CONFIGURED') {
      return res.status(503).json({
        error: 'Proxy token encryption is not configured. Set PROXY_TOKEN_SECRET in the hosting environment.',
      });
    }
    return res.status(400).json({ error: 'Could not create an encrypted token for this URL' });
  }
};
