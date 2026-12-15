'use strict';

const crypto = require('node:crypto');
const { isIP } = require('node:net');

const TOKEN_VERSION = 'v1';
const MAX_TOKEN_LENGTH = 24_000;
const MAX_URL_LENGTH = 12_000;

function getKey() {
  const secret = process.env.PROXY_TOKEN_SECRET;
  if (typeof secret !== 'string' || secret.length < 32) {
    const error = new Error('PROXY_TOKEN_SECRET is not configured or is too short');
    error.code = 'TOKEN_SECRET_NOT_CONFIGURED';
    throw error;
  }
  return crypto.createHash('sha256').update(secret, 'utf8').digest();
}

function isPrivateHostname(hostname) {
  const host = String(hostname || '')
    .toLowerCase()
    .replace(/^\[|\]$/g, '')
    .replace(/\.$/, '');

  if (
    host === 'localhost' || host.endsWith('.localhost') ||
    host === 'local' || host.endsWith('.local') ||
    host === 'metadata.google.internal'
  ) return true;

  if (isIP(host) === 4) {
    const parts = host.split('.').map(Number);
    const a = parts[0];
    const b = parts[1];
    const c = parts[2];

    return a === 0 || a === 10 || a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0 && (c === 0 || c === 2)) ||
      (a === 192 && b === 88 && c === 99) ||
      (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) ||
      (a === 203 && b === 0 && c === 113) ||
      a >= 224;
  }

  if (isIP(host) === 6) {
    if (host.startsWith('::ffff:')) {
      const mappedIPv4 = host.slice(7);
      if (isIP(mappedIPv4) === 4) return isPrivateHostname(mappedIPv4);
    }
    return host === '::' || host === '::1' ||
      /^(fc|fd|fe[89ab]|ff)/i.test(host);
  }

  return false;
}

function isAllowedHost(hostname) {
  const host = String(hostname || '').toLowerCase().replace(/\.$/, '');
  if (!host || isPrivateHostname(host)) return false;

  const configuredHosts = String(process.env.ALLOWED_HOSTS || '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  if (!configuredHosts.length || configuredHosts.includes('*')) return true;
  return configuredHosts.some((allowed) => host === allowed || host.endsWith('.' + allowed));
}

function encryptUrl(value) {
  const rawUrl = String(value || '').trim();
  if (!rawUrl || rawUrl.length > MAX_URL_LENGTH) {
    throw new Error('URL is empty or too long');
  }

  const target = new URL(rawUrl);
  if (!['http:', 'https:'].includes(target.protocol) || target.username || target.password) {
    throw new Error('Only credential-free HTTP/HTTPS URLs are supported');
  }

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(target.toString(), 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return [
    TOKEN_VERSION,
    iv.toString('base64url'),
    tag.toString('base64url'),
    ciphertext.toString('base64url'),
  ].join('.');
}

function decryptUrl(token) {
  if (typeof token !== 'string' || token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    throw new Error('Invalid token');
  }

  const parts = token.split('.');
  if (parts.length !== 4 || parts[0] !== TOKEN_VERSION) {
    throw new Error('Invalid token format');
  }

  const base64urlPattern = /^[A-Za-z0-9_-]+$/;
  if (!parts.slice(1).every((part) => base64urlPattern.test(part))) {
    throw new Error('Invalid token encoding');
  }

  const iv = Buffer.from(parts[1], 'base64url');
  const tag = Buffer.from(parts[2], 'base64url');
  const ciphertext = Buffer.from(parts[3], 'base64url');
  if (iv.length !== 12 || tag.length !== 16 || ciphertext.length === 0) {
    throw new Error('Invalid token payload');
  }

  const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), iv);
  decipher.setAuthTag(tag);
  const rawUrl = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString('utf8');

  const target = new URL(rawUrl);
  if (!['http:', 'https:'].includes(target.protocol) || target.username || target.password) {
    throw new Error('Invalid URL in token');
  }

  return target.toString();
}

module.exports = {
  encryptUrl,
  decryptUrl,
  isAllowedHost,
};
