const { Readable } = require('stream');
const { decryptUrl } = require('../lib/proxy-token.cjs');

const configuredHosts = (process.env.ALLOWED_HOSTS || '')
  .split(',')
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean);

function isPrivateHostname(hostname) {
  const host = String(hostname || '').toLowerCase().replace(/\.$/, '');
  if (
    host === 'localhost' || host.endsWith('.localhost') ||
    host === 'local' || host.endsWith('.local') ||
    host === 'metadata.google.internal'
  ) return true;
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host)) return true;
  const m = host.match(/^172\.(\d{1,3})\./);
  if (m && Number(m[1]) >= 16 && Number(m[1]) <= 31) return true;
  if (host === '::1' || host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80:')) return true;
  return false;
}

function isAllowedHost(hostname) {
  const host = String(hostname || '').toLowerCase();
  if (isPrivateHostname(host)) return false;
  if (!configuredHosts.length || configuredHosts.includes('*')) return true;
  return configuredHosts.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,HEAD,OPTIONS',
    'Access-Control-Allow-Headers': 'Range,Origin,Accept,Content-Type,User-Agent,Referer',
    'Access-Control-Expose-Headers': 'Content-Length,Content-Range,Accept-Ranges,Content-Type,ETag,Last-Modified',
  };
}

function absoluteUrl(value, base) {
  try {
    const v = String(value).trim();
    if (!v || /^(data:|blob:|javascript:|mailto:|tel:|#|about:)/i.test(v)) return null;
    return new URL(v, base).toString();
  } catch {
    return null;
  }
}

function proxyUrl(target) {
  return `/api/proxy?url=${encodeURIComponent(target)}`;
}

function safeProxy(value, base) {
  const absolute = absoluteUrl(value, base);
  if (!absolute) return value;
  try {
    const parsed = new URL(absolute);
    return isAllowedHost(parsed.hostname) ? proxyUrl(absolute) : value;
  } catch {
    return value;
  }
}

function rewriteM3U8(text, baseUrl) {
  return text.split(/\r?\n/).map((line) => {
    if (!line.trim()) return line;
    if (line.trim().startsWith('#')) {
      return line.replace(/URI\s*=\s*"([^"]+)"/gi, (m, u) => `URI="${safeProxy(u, baseUrl)}"`);
    }
    return safeProxy(line.trim(), baseUrl);
  }).join('\n');
}

function rewriteCss(text, baseUrl) {
  let out = text.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (m, q, v) => {
    return `url(${q}${safeProxy(v, baseUrl)}${q})`;
  });
  out = out.replace(/@import\s+(["'])(.*?)\1/gi, (m, q, v) => `@import ${q}${safeProxy(v, baseUrl)}${q}`);
  return out;
}

function rewriteHtml(text, baseUrl) {
  let html = text;

  // A proxied document must not keep an upstream <base> that sends future
  // relative requests directly to the original HTTP/HTTPS host.
  html = html.replace(/<base\b[^>]*>/gi, '');

  const attrs = [
    'href','src','action','poster','cite','longdesc','manifest','ping','profile',
    'background','data-src','data-url','data-href','data-poster','formaction',
    'src-orig','href-orig','content'
  ].join('|');

  html = html.replace(
    new RegExp(`\\b(${attrs})\\s*=\\s*(["'])(.*?)\\2`, 'gi'),
    (m, attr, quote, value) => {
      // Meta refresh content needs special handling; ordinary content attributes
      // are left alone unless they clearly contain a URL.
      if (String(attr).toLowerCase() === 'content' && !/^\s*\d+\s*;\s*url=/i.test(value)) return m;
      if (String(attr).toLowerCase() === 'content') {
        return `${attr}=${quote}${value.replace(/(url\s*=\s*)([^;\s]+)/i, (x,p,u) => p + safeProxy(u, baseUrl))}${quote}`;
      }
      return `${attr}=${quote}${safeProxy(value, baseUrl)}${quote}`;
    }
  );

  html = html.replace(/\bsrcset\s*=\s*(["'])(.*?)\1/gi, (m, quote, value) => {
    const rewritten = value.split(',').map((item) => {
      const parts = item.trim().split(/\s+/);
      if (parts[0]) parts[0] = safeProxy(parts[0], baseUrl);
      return parts.join(' ');
    }).join(', ');
    return `srcset=${quote}${rewritten}${quote}`;
  });

  html = html.replace(/style\s*=\s*(["'])(.*?)\1/gi, (m, quote, value) => {
    return `style=${quote}${rewriteCss(value, baseUrl)}${quote}`;
  });

  html = html.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (m, quote, value) => {
    return `url(${quote}${safeProxy(value, baseUrl)}${quote})`;
  });

  // Rewrite common absolute HTTP(S) URLs embedded in HTML attributes and
  // inline data so ordinary links do not escape the proxy.
  html = html.replace(/(https?:\/\/[^\s"'<>\\)]+)(?=[\s"'<>\\)])/gi, (m) => safeProxy(m, baseUrl));

  return html;
}

function getContentType(headers) {
  return headers.get('content-type') || '';
}

function isTextLike(contentType, url) {
  return /text\/(html|css)|application\/(xhtml\+xml|json|javascript)|javascript/i.test(contentType) ||
    /\.(html?|xhtml|css|js|json)(?:$|\?)/i.test(url);
}

module.exports = async function handler(req, res) {
  Object.entries(corsHeaders()).forEach(([key, value]) => res.setHeader(key, value));

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!['GET', 'HEAD'].includes(req.method)) return res.status(405).json({ error: 'Method not allowed' });

  const rawToken = typeof req.query.t === 'string' ? req.query.t : '';
  let rawUrl = typeof req.query.url === 'string' ? req.query.url : '';

  // Continue supporting previously generated encrypted links, while restoring the original URL format.
  if (rawToken) {
    try {
      rawUrl = decryptUrl(rawToken);
    } catch (error) {
      if (error && error.code === 'TOKEN_SECRET_NOT_CONFIGURED') {
        return res.status(503).json({
          error: 'Token links require PROXY_TOKEN_SECRET to be configured.',
        });
      }
      return res.status(400).json({ error: 'Invalid or unreadable token' });
    }
  }
  if (!rawUrl) return res.status(400).json({ error: 'Missing url parameter' });

  let target;
  try {
    target = new URL(rawUrl);
  } catch {
    return res.status(400).json({ error: 'Invalid URL' });
  }

  if (!['http:', 'https:'].includes(target.protocol)) {
    return res.status(400).json({ error: 'Only HTTP and HTTPS URLs are supported' });
  }
  if (!isAllowedHost(target.hostname)) {
    return res.status(403).json({ error: 'Host is not allowed or is private/local' });
  }

  const upstreamHeaders = {
    'User-Agent': req.headers['user-agent'] || 'Mozilla/5.0 (compatible; HTTPS-Proxy/1.0)',
    'Accept': req.headers.accept || '*/*',
    'Accept-Encoding': 'identity',
  };
  if (req.headers.range) upstreamHeaders.Range = req.headers.range;
  if (req.headers.referer) upstreamHeaders.Referer = req.headers.referer;
  if (req.headers.origin) upstreamHeaders.Origin = req.headers.origin;

  let upstream;
  try {
    upstream = await fetch(target.toString(), {
      method: req.method,
      headers: upstreamHeaders,
      redirect: 'follow',
    });
  } catch {
    return res.status(502).json({ error: 'Upstream request failed' });
  }

  const finalUrl = new URL(upstream.url || target.toString());
  if (!isAllowedHost(finalUrl.hostname)) {
    return res.status(502).json({ error: 'Upstream redirected to a blocked/private host' });
  }

  const contentType = getContentType(upstream.headers);
  const urlString = finalUrl.pathname + finalUrl.search;
  const isM3U8 = /\.m3u8(?:$|\?)/i.test(urlString) || /mpegurl|m3u8/i.test(contentType);
  const isHtml = /text\/html|application\/xhtml\+xml/i.test(contentType) || /\.(html?|xhtml)(?:$|\?)/i.test(urlString);
  const isCss = /text\/css/i.test(contentType) || /\.css(?:$|\?)/i.test(urlString);

  // Rewrite documents/stylesheets/playlists so their internal requests also
  // stay on the HTTPS proxy origin.
  if (req.method === 'GET' && (isM3U8 || isHtml || isCss)) {
    try {
      const text = await upstream.text();
      let body;
      let outputType = contentType || 'text/plain; charset=utf-8';

      if (isM3U8) {
        body = rewriteM3U8(text, finalUrl.toString());
        outputType = 'application/vnd.apple.mpegurl; charset=utf-8';
      } else if (isHtml) {
        body = rewriteHtml(text, finalUrl.toString());
        outputType = contentType || 'text/html; charset=utf-8';
      } else {
        body = rewriteCss(text, finalUrl.toString());
        outputType = contentType || 'text/css; charset=utf-8';
      }

      res.setHeader('Content-Type', outputType);
      res.setHeader('Cache-Control', 'no-store, max-age=0');
      return res.status(upstream.status).send(body);
    } catch {
      return res.status(502).json({ error: 'Failed to read upstream response' });
    }
  }

  // Pass through normal files: images, video, audio, fonts, archives, PDFs,
  // binary API responses, etc. The body is streamed rather than buffered.
  for (const name of [
    'content-type','content-length','content-range','accept-ranges',
    'etag','last-modified','cache-control','content-disposition'
  ]) {
    const value = upstream.headers.get(name);
    if (value) res.setHeader(name, value);
  }

  if (req.method === 'HEAD') return res.status(upstream.status).end();
  if (!upstream.body) return res.status(upstream.status).end();

  try {
    Readable.fromWeb(upstream.body).pipe(res);
  } catch {
    try {
      const buffer = Buffer.from(await upstream.arrayBuffer());
      return res.status(upstream.status).send(buffer);
    } catch {
      return res.status(502).json({ error: 'Failed to stream upstream response' });
    }
  }
};
