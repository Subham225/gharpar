import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const CMS_STORE_PATH = path.resolve(DATA_DIR, 'cms-store.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Session signing key from env with cryptographic in-memory fallback (never hardcoded)
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

interface ClaimedCredential {
  saltHex: string;
  hashHex: string;
  claimedAt: number;
}

// One-time runtime claim store used only when process.env.ADMIN_PASSWORD is unset in preview
let claimedCredential: ClaimedCredential | null = null;

// Sliding-window rate limit per IP for login attempts
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_FAILED_ATTEMPTS = 10;
const RATE_WINDOW_MS = 15 * 60 * 1000;

export interface StoredCategory {
  id: string;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  sortOrder: number;
}

export interface StoredService {
  id: string;
  categoryId: string;
  title: string;
  tagline: string;
  description: string;
  image: string;
  priceSuffix: string;
  duration: string;
  rating: number;
  reviewsCount: number;
  badge: string;
  included: string[];
  excluded: string[];
  sortOrder: number;
}

export interface StoredSiteConfig {
  catalogSeeded: boolean;
  brandTagline: string;
  heroSubtitle: string;
  heroSlideImages: string[];
  heroSlideCaptions: string[];
  heroSlideTags: string[];
  electricianTitle: string;
  electricianDescription: string;
  electricianImage: string;
  moversTitle: string;
  moversDescription: string;
  moversImage: string;
  turnkeyTitle: string;
  turnkeyDescription: string;
  turnkeyImage: string;
}

interface CmsStoreData {
  categories: Record<string, StoredCategory>;
  services: Record<string, StoredService>;
  deletedCategoryIds: string[];
  deletedServiceIds: string[];
  siteConfig: StoredSiteConfig | null;
  updatedAt: number;
}

function createEmptyCmsStore(): CmsStoreData {
  return {
    categories: {},
    services: {},
    deletedCategoryIds: [],
    deletedServiceIds: [],
    siteConfig: null,
    updatedAt: Date.now(),
  };
}

function loadCmsStore(): CmsStoreData {
  try {
    if (!fs.existsSync(CMS_STORE_PATH)) {
      return createEmptyCmsStore();
    }
    const raw = fs.readFileSync(CMS_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CmsStoreData>;
    return {
      categories: parsed.categories && typeof parsed.categories === 'object' ? parsed.categories : {},
      services: parsed.services && typeof parsed.services === 'object' ? parsed.services : {},
      deletedCategoryIds: Array.isArray(parsed.deletedCategoryIds)
        ? parsed.deletedCategoryIds.filter((v): v is string => typeof v === 'string')
        : [],
      deletedServiceIds: Array.isArray(parsed.deletedServiceIds)
        ? parsed.deletedServiceIds.filter((v): v is string => typeof v === 'string')
        : [],
      siteConfig: parsed.siteConfig && typeof parsed.siteConfig === 'object' ? parsed.siteConfig : null,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return createEmptyCmsStore();
  }
}

let cmsStore: CmsStoreData = loadCmsStore();

function persistCmsStore(): void {
  cmsStore.updatedAt = Date.now();
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${CMS_STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(cmsStore, null, 2), 'utf8');
  fs.renameSync(tmpPath, CMS_STORE_PATH);
}

function cleanStr(val: unknown, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function isValidSlugId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{2,64}$/.test(id);
}

function getConfiguredEnvPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (getConfiguredEnvPassword().length > 0) return 'env';
  if (claimedCredential !== null) return 'claimed';
  return 'unclaimed';
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function verifyPasswordConstantTime(candidate: string): boolean {
  const envPass = getConfiguredEnvPassword();
  if (envPass.length > 0) {
    return crypto.timingSafeEqual(sha256Buffer(candidate), sha256Buffer(envPass));
  }
  if (claimedCredential !== null) {
    const derived = crypto.scryptSync(candidate, claimedCredential.saltHex, 64);
    const stored = Buffer.from(claimedCredential.hashHex, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  }
  return false;
}

function issueAdminToken(): { token: string; expiresAt: number } {
  const now = Date.now();
  const expiresAt = now + TOKEN_TTL_MS;
  const payloadB64 = Buffer.from(
    JSON.stringify({ role: 'admin', iat: now, exp: expiresAt }),
    'utf8'
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('hex');
  return {
    token: `${payloadB64}.${signature}`,
    expiresAt,
  };
}

function verifyAdminToken(authHeader: string | undefined): { valid: boolean; expiresAt?: number } {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { valid: false };
  }
  const rawToken = authHeader.slice('Bearer '.length).trim();
  const dotIdx = rawToken.indexOf('.');
  if (dotIdx <= 0) return { valid: false };

  const payloadB64 = rawToken.slice(0, dotIdx);
  const sigHex = rawToken.slice(dotIdx + 1);
  if (!/^[a-f0-9]{64}$/i.test(sigHex)) return { valid: false };

  const expectedSigHex = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('hex');

  const sigBuf = Buffer.from(sigHex, 'hex');
  const expectedBuf = Buffer.from(expectedSigHex, 'hex');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false };
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    if (parsed.role !== 'admin' || typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) {
      return { valid: false };
    }
    return { valid: true, expiresAt: parsed.exp };
  } catch {
    return { valid: false };
  }
}

function requireAdminAuth(req: Request, res: Response): boolean {
  const tokenState = verifyAdminToken(req.headers.authorization);
  if (!tokenState.valid) {
    res.status(401).json({ error: 'Admin session expired or unauthorized. Please unlock with your admin password.' });
    return false;
  }
  return true;
}

function getClientKey(req: Request): string {
  return req.ip || 'unknown';
}

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(clientKey);
  if (!entry) return false;
  if (entry.resetAt <= now) {
    loginAttempts.delete(clientKey);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedAttempt(clientKey: string): void {
  const now = Date.now();
  const existing = loginAttempts.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    loginAttempts.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

function detectImageExtension(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

function getBaseUrl(req: Request): string {
  const envUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && !envUrl.includes('MY_APP_URL')) {
    return envUrl;
  }
  const proto = req.protocol || 'https';
  const host = req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use('/api', express.json({ limit: '5mb' }));

  // Admin Auth Routes
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const mode = getAuthMode();
    const tokenState = verifyAdminToken(req.headers.authorization);
    res.json({
      mode,
      configured: mode !== 'unclaimed',
      authenticated: tokenState.valid,
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const mode = getAuthMode();
    if (mode !== 'unclaimed') {
      res.status(409).json({
        error: 'Admin password is already configured. Please sign in instead.',
      });
      return;
    }

    const body = req.body as { password?: unknown; confirmPassword?: unknown } | undefined;
    const password = typeof body?.password === 'string' ? body.password : '';
    const confirmPassword =
      typeof body?.confirmPassword === 'string' ? body.confirmPassword : undefined;

    if (password.length < 6 || password.length > 128) {
      res.status(400).json({
        error: 'Password must be between 6 and 128 characters.',
      });
      return;
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    const saltHex = crypto.randomBytes(16).toString('hex');
    const hashHex = crypto.scryptSync(password, saltHex, 64).toString('hex');
    claimedCredential = {
      saltHex,
      hashHex,
      claimedAt: Date.now(),
    };

    const issued = issueAdminToken();
    res.status(201).json({
      mode: 'claimed',
      token: issued.token,
      expiresAt: issued.expiresAt,
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientKey = getClientKey(req);
    if (isRateLimited(clientKey)) {
      res.status(429).json({
        error: 'Too many failed login attempts. Please wait 15 minutes before trying again.',
      });
      return;
    }

    const mode = getAuthMode();
    if (mode === 'unclaimed') {
      res.status(400).json({
        error: 'Admin password has not been claimed yet.',
      });
      return;
    }

    const body = req.body as { password?: unknown } | undefined;
    const password = typeof body?.password === 'string' ? body.password : '';

    if (password.length === 0 || password.length > 128) {
      recordFailedAttempt(clientKey);
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }

    if (!verifyPasswordConstantTime(password)) {
      recordFailedAttempt(clientKey);
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }

    loginAttempts.delete(clientKey);
    const issued = issueAdminToken();
    res.json({
      mode,
      token: issued.token,
      expiresAt: issued.expiresAt,
    });
  });

  app.post('/api/admin/verify', (req: Request, res: Response) => {
    const tokenState = verifyAdminToken(req.headers.authorization);
    if (!tokenState.valid) {
      res.status(401).json({ error: 'Admin session expired or invalid.' });
      return;
    }
    res.json({ ok: true, expiresAt: tokenState.expiresAt });
  });

  // Public CMS Read State (shared across visitors on the hosted app)
  app.get('/api/cms/state', (_req: Request, res: Response) => {
    res.json({
      categories: Object.values(cmsStore.categories).sort((a, b) => a.sortOrder - b.sortOrder),
      services: Object.values(cmsStore.services).sort((a, b) => a.sortOrder - b.sortOrder),
      deletedCategoryIds: cmsStore.deletedCategoryIds,
      deletedServiceIds: cmsStore.deletedServiceIds,
      siteConfig: cmsStore.siteConfig,
      updatedAt: cmsStore.updatedAt,
    });
  });

  // Protected Image Upload Route (Bearer Token Required)
  app.post('/api/cms/upload-image', (req: Request, res: Response) => {
    if (!requireAdminAuth(req, res)) return;
    const body = req.body as { dataUrl?: unknown } | undefined;
    const rawDataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl.trim() : '';

    const match = /^data:image\/(?:jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/i.exec(rawDataUrl);
    if (!match) {
      res.status(400).json({ error: 'Invalid image payload. Supported formats: JPEG, PNG, WebP.' });
      return;
    }

    const buf = Buffer.from(match[1], 'base64');
    if (buf.length === 0 || buf.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: 'Image file must be under 3 MB.' });
      return;
    }

    const detected = detectImageExtension(buf);
    if (!detected) {
      res.status(400).json({ error: 'Unrecognized or corrupted image file.' });
      return;
    }

    const filename = `cms-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${detected.ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid target path.' });
      return;
    }

    fs.writeFileSync(targetPath, buf);
    res.status(201).json({
      url: `/cms-uploads/${filename}`,
      filename,
    });
  });

  // Protected Image Delete Route (only removes uploaded /cms-uploads/* files safely)
  app.delete('/api/cms/upload-image/:filename', (req: Request, res: Response) => {
    if (!requireAdminAuth(req, res)) return;
    const filename = String(req.params.filename || '');
    if (!/^cms-[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(filename)) {
      res.status(400).json({ error: 'Invalid upload filename.' });
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid target path.' });
      return;
    }
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    res.json({ ok: true });
  });

  // Serve Uploaded Images Safely
  app.get('/cms-uploads/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    if (!/^cms-[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(filename)) {
      res.status(404).end();
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(targetPath)) {
      res.status(404).end();
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(targetPath);
  });

  // Protected Category Save & Delete
  app.put('/api/cms/category/:id', (req: Request, res: Response) => {
    if (!requireAdminAuth(req, res)) return;
    const id = cleanStr(req.params.id, 64);
    if (!isValidSlugId(id)) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }
    const body = req.body as Record<string, unknown> | undefined;
    const cat: StoredCategory = {
      id,
      name: cleanStr(body?.name, 80) || 'Category',
      tagline: cleanStr(body?.tagline, 160) || cleanStr(body?.name, 80) || 'Category',
      description: cleanStr(body?.description, 600) || cleanStr(body?.name, 80) || 'Category',
      heroImage: cleanStr(body?.heroImage, 300000),
      sortOrder: Math.min(1000, Math.max(0, Math.round(Number(body?.sortOrder) || 0))),
    };
    cmsStore.categories[id] = cat;
    cmsStore.deletedCategoryIds = cmsStore.deletedCategoryIds.filter((d) => d !== id);
    persistCmsStore();
    res.json({ ok: true, category: cat });
  });

  app.delete('/api/cms/category/:id', (req: Request, res: Response) => {
    if (!requireAdminAuth(req, res)) return;
    const id = cleanStr(req.params.id, 64);
    if (!isValidSlugId(id)) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }
    delete cmsStore.categories[id];
    if (!cmsStore.deletedCategoryIds.includes(id)) {
      cmsStore.deletedCategoryIds.push(id);
    }
    Object.keys(cmsStore.services).forEach((sId) => {
      if (cmsStore.services[sId]?.categoryId === id) {
        delete cmsStore.services[sId];
        if (!cmsStore.deletedServiceIds.includes(sId)) {
          cmsStore.deletedServiceIds.push(sId);
        }
      }
    });
    persistCmsStore();
    res.json({ ok: true });
  });

  // Protected Service Save & Delete
  app.put('/api/cms/service/:id', (req: Request, res: Response) => {
    if (!requireAdminAuth(req, res)) return;
    const id = cleanStr(req.params.id, 64);
    if (!isValidSlugId(id)) {
      res.status(400).json({ error: 'Invalid service ID.' });
      return;
    }
    const body = req.body as Record<string, unknown> | undefined;
    const categoryId = cleanStr(body?.categoryId, 64);
    if (!isValidSlugId(categoryId)) {
      res.status(400).json({ error: 'Invalid category ID for service.' });
      return;
    }
    const srv: StoredService = {
      id,
      categoryId,
      title: cleanStr(body?.title, 120) || 'Service',
      tagline: cleanStr(body?.tagline, 180) || cleanStr(body?.title, 120) || 'Service',
      description: cleanStr(body?.description, 1000) || cleanStr(body?.title, 120) || 'Service',
      image: cleanStr(body?.image, 300000),
      priceSuffix: cleanStr(body?.priceSuffix, 80) || 'session',
      duration: cleanStr(body?.duration, 80) || '1 - 2 hours',
      rating: Math.min(5, Math.max(1, Number(body?.rating) || 4.85)),
      reviewsCount: Math.min(1000000, Math.max(0, Math.round(Number(body?.reviewsCount) || 50))),
      badge: cleanStr(body?.badge, 60),
      included: Array.isArray(body?.included)
        ? body.included.slice(0, 12).map((s) => cleanStr(s, 200)).filter(Boolean)
        : [],
      excluded: Array.isArray(body?.excluded)
        ? body.excluded.slice(0, 12).map((s) => cleanStr(s, 200)).filter(Boolean)
        : [],
      sortOrder: Math.min(1000, Math.max(0, Math.round(Number(body?.sortOrder) || 0))),
    };
    cmsStore.services[id] = srv;
    cmsStore.deletedServiceIds = cmsStore.deletedServiceIds.filter((d) => d !== id);
    persistCmsStore();
    res.json({ ok: true, service: srv });
  });

  app.delete('/api/cms/service/:id', (req: Request, res: Response) => {
    if (!requireAdminAuth(req, res)) return;
    const id = cleanStr(req.params.id, 64);
    if (!isValidSlugId(id)) {
      res.status(400).json({ error: 'Invalid service ID.' });
      return;
    }
    delete cmsStore.services[id];
    if (!cmsStore.deletedServiceIds.includes(id)) {
      cmsStore.deletedServiceIds.push(id);
    }
    persistCmsStore();
    res.json({ ok: true });
  });

  // Protected Site Config Save
  app.put('/api/cms/site-config', (req: Request, res: Response) => {
    if (!requireAdminAuth(req, res)) return;
    const body = req.body as Record<string, unknown> | undefined;
    const heroSlideImages = Array.isArray(body?.heroSlideImages)
      ? body.heroSlideImages.slice(0, 6).map((s) => cleanStr(s, 300000))
      : [];
    const heroSlideCaptions = Array.isArray(body?.heroSlideCaptions)
      ? body.heroSlideCaptions.slice(0, 6).map((s) => cleanStr(s, 160))
      : [];
    const heroSlideTags = Array.isArray(body?.heroSlideTags)
      ? body.heroSlideTags.slice(0, 6).map((s) => cleanStr(s, 60))
      : [];

    const cfg: StoredSiteConfig = {
      catalogSeeded: Boolean(body?.catalogSeeded),
      brandTagline: cleanStr(body?.brandTagline, 120) || 'Har Zaroorat, Ab GharPe.',
      heroSubtitle:
        cleanStr(body?.heroSubtitle, 400) ||
        'Verified horticulturists, licensed electricians, white-glove movers, authentic homestyle chefs, and trained house help—crafted exclusively for Kolkata residences.',
      heroSlideImages,
      heroSlideCaptions,
      heroSlideTags,
      electricianTitle: cleanStr(body?.electricianTitle, 100) || 'Want an Electrician?',
      electricianDescription: cleanStr(body?.electricianDescription, 400) || 'Licensed Kolkata electrical team.',
      electricianImage: cleanStr(body?.electricianImage, 300000),
      moversTitle: cleanStr(body?.moversTitle, 100) || 'Want to Shift?',
      moversDescription: cleanStr(body?.moversDescription, 400) || 'Safe home shifting across Kolkata.',
      moversImage: cleanStr(body?.moversImage, 300000),
      turnkeyTitle: cleanStr(body?.turnkeyTitle, 100) || 'Custom Home & Turnkey Upkeep',
      turnkeyDescription: cleanStr(body?.turnkeyDescription, 500) || 'Turnkey residence management across Kolkata.',
      turnkeyImage: cleanStr(body?.turnkeyImage, 300000),
    };
    cmsStore.siteConfig = cfg;
    persistCmsStore();
    res.json({ ok: true, siteConfig: cfg });
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Favicon ICO fallback so browsers requesting /favicon.ico directly always get 200 OK
  app.get('/favicon.ico', (_req: Request, res: Response) => {
    const prodIcon = path.resolve(__dirname, 'dist', 'favicon.ico');
    const publicIcon = path.resolve(__dirname, 'public', 'favicon.ico');
    const iconPath = fs.existsSync(prodIcon) ? prodIcon : publicIcon;
    if (fs.existsSync(iconPath)) {
      res.type('image/x-icon').sendFile(iconPath);
      return;
    }
    res.status(404).end();
  });

  // Advanced SEO: robots.txt & sitemap.xml
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;
    res.type('application/xml').send(xml);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GHAR PE server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
