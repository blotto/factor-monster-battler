import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SERVICE_NAME = 'factor-monster-battler';
const SERVICE_VERSION = '1.0.0';
const PORT = Number.parseInt(process.env.PORT ?? '8080', 10) || 8080;
const HOST = '0.0.0.0';

const currentDir = resolve(fileURLToPath(new URL('.', import.meta.url)));
const candidateDistDirs = [
  resolve(currentDir, '../../dist'),
  resolve(currentDir, '../dist'),
  resolve(process.cwd(), 'dist'),
];
const distDir = candidateDistDirs.find((dir) => existsSync(dir)) ?? resolve(process.cwd(), 'dist');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
};

function applySecurityHeaders(res: ServerResponse): void {
  for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
    res.setHeader(header, value);
  }
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown, method: string): void {
  const body = JSON.stringify(payload);
  applySecurityHeaders(res);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
  });
  if (method === 'HEAD') {
    res.end();
    return;
  }
  res.end(body);
}

function resolveSafeFilePath(requestPath: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(requestPath);
  } catch {
    return null;
  }

  const trimmed = decoded.replace(/^\/+/, '');
  const normalized = normalize(trimmed);
  if (normalized.startsWith('..')) {
    return null;
  }

  const fullPath = resolve(distDir, normalized);
  if (fullPath !== distDir && !fullPath.startsWith(`${distDir}/`)) {
    return null;
  }
  return fullPath;
}

function serveFile(res: ServerResponse, filePath: string, method: string, isHashedAsset: boolean): void {
  const ext = extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
  const cacheControl = isHashedAsset
    ? 'public, max-age=31536000, immutable'
    : ext === '.html'
      ? 'no-cache'
      : 'public, max-age=3600';

  const content = readFileSync(filePath);
  applySecurityHeaders(res);
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    'Content-Length': content.byteLength,
  });

  if (method === 'HEAD') {
    res.end();
    return;
  }
  res.end(content);
}

function handleRequest(req: IncomingMessage, res: ServerResponse): void {
  const method = req.method ?? 'GET';
  const rawUrl = req.url ?? '/';
  const parsed = new URL(rawUrl, `http://${req.headers.host ?? 'localhost'}`);
  const pathname = parsed.pathname;

  if (pathname === '/api/health') {
    if (method !== 'GET' && method !== 'HEAD') {
      sendJson(res, 405, { ok: false, error: 'Method Not Allowed' }, method);
      return;
    }
    sendJson(
      res,
      200,
      { ok: true, service: SERVICE_NAME, version: SERVICE_VERSION },
      method,
    );
    return;
  }

  if (pathname.startsWith('/api/')) {
    sendJson(res, 404, { ok: false, error: 'Not Found' }, method);
    return;
  }

  if (method !== 'GET' && method !== 'HEAD') {
    applySecurityHeaders(res);
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  const safePath = resolveSafeFilePath(pathname);
  if (safePath && existsSync(safePath) && statSync(safePath).isFile()) {
    const isHashedAsset = pathname.startsWith('/assets/');
    serveFile(res, safePath, method, isHashedAsset);
    return;
  }

  // Missing static asset files with extensions should return 404 rather than HTML
  if (extname(pathname) !== '') {
    applySecurityHeaders(res);
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const indexPath = join(distDir, 'index.html');
  if (existsSync(indexPath)) {
    serveFile(res, indexPath, method, false);
    return;
  }

  applySecurityHeaders(res);
  res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Client build not found. Run `npm run build` first.');
}

const server = createServer(handleRequest);

server.listen(PORT, HOST, () => {
  console.log(`[${SERVICE_NAME}] listening on http://${HOST}:${PORT} (dist: ${distDir})`);
});

function shutdown(signal: string): void {
  console.log(`[${SERVICE_NAME}] received ${signal}, shutting down gracefully...`);
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
