import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const WORKSPACE_ROOT = process.cwd();
const UPLOADS_DIR = path.resolve(WORKSPACE_ROOT, 'uploads');
const DOWNLOADS_DIR = path.resolve(WORKSPACE_ROOT, 'downloads');
const MAX_UPLOAD_BYTES = 250 * 1024 * 1024; // 250 MB
const PREVIEW_MAX_BYTES = 32 * 1024; // 32 KB text preview

interface FileEntry {
  name: string;
  size: number;
  updatedAt: string;
  extension: string;
  folder: 'uploads' | 'downloads';
}

function ensureDirectoriesSync(): void {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
}

function sanitizeFilename(rawName: string): string | null {
  if (!rawName || typeof rawName !== 'string') return null;
  let decoded = rawName;
  try {
    decoded = decodeURIComponent(rawName);
  } catch {
    return null;
  }

  // Remove any path separators and control characters
  const base = path.basename(decoded).replace(/[\u0000-\u001f\u007f]/g, '').trim();
  if (!base || base === '.' || base === '..' || base.startsWith('.')) {
    return null;
  }

  // Keep safe filename characters
  const cleaned = base.replace(/[^a-zA-Z0-9._ -]/g, '_').replace(/\s+/g, ' ').trim();
  if (!cleaned || cleaned.length > 200 || cleaned.startsWith('.')) {
    return null;
  }
  return cleaned;
}

function resolveConfinedPath(baseDir: string, rawFilename: string): { filePath: string; safeName: string } | null {
  const safeName = sanitizeFilename(rawFilename);
  if (!safeName) return null;

  const resolved = path.resolve(baseDir, safeName);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  return { filePath: resolved, safeName };
}

async function listDirectoryFiles(baseDir: string, folder: 'uploads' | 'downloads'): Promise<FileEntry[]> {
  ensureDirectoriesSync();
  const entries = await fsp.readdir(baseDir, { withFileTypes: true });
  const results: FileEntry[] = [];

  for (const entry of entries) {
    if (!entry.isFile() || entry.name.startsWith('.') || entry.name.endsWith('.part')) {
      continue;
    }
    const fullPath = path.resolve(baseDir, entry.name);
    if (!fullPath.startsWith(baseDir + path.sep)) continue;

    try {
      const stat = await fsp.stat(fullPath);
      const ext = path.extname(entry.name).replace(/^\./, '').toLowerCase() || 'file';
      results.push({
        name: entry.name,
        size: stat.size,
        updatedAt: stat.mtime.toISOString(),
        extension: ext,
        folder,
      });
    } catch {
      // Skip files that disappeared mid-scan
    }
  }

  results.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  return results;
}

async function startServer(): Promise<void> {
  ensureDirectoriesSync();
  const app = express();
  app.disable('x-powered-by');

  // List uploaded files and downloadable zip packages
  app.get('/api/files', async (_req: Request, res: Response) => {
    try {
      const [uploads, downloads] = await Promise.all([
        listDirectoryFiles(UPLOADS_DIR, 'uploads'),
        listDirectoryFiles(DOWNLOADS_DIR, 'downloads'),
      ]);
      res.json({ uploads, downloads, maxUploadBytes: MAX_UPLOAD_BYTES });
    } catch (err) {
      console.error('Failed to list workspace files:', err);
      res.status(500).json({ error: 'Unable to list files.' });
    }
  });

  // Stream a large file directly into /uploads without buffering entire file in RAM
  app.post('/api/files/upload', (req: Request, res: Response) => {
    const rawName =
      typeof req.query.filename === 'string'
        ? req.query.filename
        : typeof req.headers['x-file-name'] === 'string'
          ? req.headers['x-file-name']
          : '';

    const target = resolveConfinedPath(UPLOADS_DIR, rawName);
    if (!target) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }

    const declaredLength = Number(req.headers['content-length'] || 0);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_UPLOAD_BYTES) {
      res.status(413).json({ error: 'File exceeds the 250 MB upload limit.' });
      return;
    }

    const tempName = `.upload_${crypto.randomBytes(8).toString('hex')}.part`;
    const tempPath = path.resolve(UPLOADS_DIR, tempName);
    if (!tempPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(500).json({ error: 'Upload path error.' });
      return;
    }

    const writeStream = fs.createWriteStream(tempPath, { flags: 'wx' });
    let bytesWritten = 0;
    let settled = false;

    const cleanupTemp = () => {
      fs.unlink(tempPath, () => {});
    };

    const fail = (status: number, message: string) => {
      if (settled) return;
      settled = true;
      writeStream.destroy();
      cleanupTemp();
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      }
    };

    req.on('data', (chunk: Buffer) => {
      bytesWritten += chunk.length;
      if (bytesWritten > MAX_UPLOAD_BYTES) {
        req.pause();
        fail(413, 'File exceeds the 250 MB upload limit.');
        return;
      }
      if (!writeStream.write(chunk)) {
        req.pause();
      }
    });

    writeStream.on('drain', () => {
      if (!settled) {
        req.resume();
      }
    });

    req.on('aborted', () => {
      fail(499, 'Upload canceled.');
    });

    req.on('error', () => {
      fail(500, 'Upload stream interrupted.');
    });

    writeStream.on('error', () => {
      fail(500, 'Failed to write uploaded file.');
    });

    req.on('end', () => {
      if (settled) return;
      writeStream.end(async () => {
        if (settled) return;
        try {
          await fsp.rename(tempPath, target.filePath);
          const stat = await fsp.stat(target.filePath);
          settled = true;
          res.status(201).json({
            file: {
              name: target.safeName,
              size: stat.size,
              updatedAt: stat.mtime.toISOString(),
              extension: path.extname(target.safeName).replace(/^\./, '').toLowerCase() || 'file',
              folder: 'uploads',
            },
          });
        } catch {
          fail(500, 'Failed to finalize uploaded file.');
        }
      });
    });
  });

  // Preview beginning of an uploaded file safely as UTF-8 text
  app.get('/api/files/:filename/preview', async (req: Request, res: Response) => {
    const rawParam = Array.isArray(req.params.filename) ? req.params.filename[0] : req.params.filename;
    const target = resolveConfinedPath(UPLOADS_DIR, rawParam);
    if (!target) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }

    try {
      const stat = await fsp.stat(target.filePath);
      if (!stat.isFile()) {
        res.status(404).json({ error: 'File not found.' });
        return;
      }

      const handle = await fsp.open(target.filePath, 'r');
      try {
        const readSize = Math.min(stat.size, PREVIEW_MAX_BYTES);
        const buffer = Buffer.alloc(readSize);
        await handle.read(buffer, 0, readSize, 0);

        const isBinary = buffer.includes(0);
        if (isBinary) {
          res.json({
            name: target.safeName,
            size: stat.size,
            isBinary: true,
            truncated: stat.size > readSize,
            content: '',
          });
          return;
        }

        res.json({
          name: target.safeName,
          size: stat.size,
          isBinary: false,
          truncated: stat.size > readSize,
          content: buffer.toString('utf8'),
        });
      } finally {
        await handle.close();
      }
    } catch {
      res.status(404).json({ error: 'File not found.' });
    }
  });

  // Delete an uploaded file
  app.delete('/api/files/:filename', async (req: Request, res: Response) => {
    const rawParam = Array.isArray(req.params.filename) ? req.params.filename[0] : req.params.filename;
    const target = resolveConfinedPath(UPLOADS_DIR, rawParam);
    if (!target) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }

    try {
      await fsp.unlink(target.filePath);
      res.json({ deleted: target.safeName });
    } catch {
      res.status(404).json({ error: 'File not found.' });
    }
  });

  // Download an edited zip package from /downloads
  app.get('/api/downloads/:filename', async (req: Request, res: Response) => {
    const rawParam = Array.isArray(req.params.filename) ? req.params.filename[0] : req.params.filename;
    const target = resolveConfinedPath(DOWNLOADS_DIR, rawParam);
    if (!target) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }

    try {
      const stat = await fsp.stat(target.filePath);
      if (!stat.isFile()) {
        res.status(404).json({ error: 'File not found.' });
        return;
      }

      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', `attachment; filename="${target.safeName}"`);
      res.setHeader('Content-Length', String(stat.size));
      res.setHeader('Content-Type', 'application/octet-stream');

      const stream = fs.createReadStream(target.filePath);
      stream.on('error', () => {
        if (!res.headersSent) {
          res.status(500).end();
        }
      });
      stream.pipe(res);
    } catch {
      res.status(404).json({ error: 'File not found.' });
    }
  });

  // Serve Vite dev middleware in development or built dist/ in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    // Provide a WebSocket-free @vite/client module so styles and HMR hooks work
    // cleanly without attempting to open a blocked HMR WebSocket in preview.
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  }
  style.textContent = content;
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) {
  return url;
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(WORKSPACE_ROOT, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`File Dock server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
