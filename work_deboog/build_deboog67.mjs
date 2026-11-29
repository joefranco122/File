import fs from 'fs';
import path from 'path';

const SRC = path.resolve('work_deboog/DEBOOG.66.html');
const OUT = path.resolve('work_deboog/DEBOOG.67.html');

let html = fs.readFileSync(SRC, 'utf8');
const originalLen = html.length;

function replaceExact(label, target, replacement) {
  const parts = html.split(target);
  if (parts.length !== 2) {
    throw new Error(`Anchor "${label}" expected 1 match, found ${parts.length - 1}`);
  }
  html = parts[0] + replacement + parts[1];
  console.log(`[OK] ${label} (${target.length} -> ${replacement.length} chars)`);
}

function replaceRange(label, startMarker, endMarker, replacement, includeEnd = false) {
  const s = html.indexOf(startMarker);
  if (s < 0) throw new Error(`Start marker not found for "${label}": ${startMarker.slice(0, 60)}`);
  const e = html.indexOf(endMarker, s + startMarker.length);
  if (e < 0) throw new Error(`End marker not found for "${label}": ${endMarker.slice(0, 60)}`);
  const cutEnd = includeEnd ? e + endMarker.length : e;
  html = html.slice(0, s) + replacement + html.slice(cutEnd);
  console.log(`[OK] ${label} (range ${cutEnd - s} -> ${replacement.length} chars)`);
}

// ============================================================================
// 1. HEAD / VERSION / META (Phase 1)
// ============================================================================
replaceExact(
  'Head title & meta',
  `<title>DEBOOGER2K — DEBOOG.66</title>
    <meta name="description" content="DEBOOGER2K (DEBOOG.66) — Local offline HTML and React workspace for preview, visual editing, auditing, testing, and export." />
    <meta property="og:title" content="DEBOOGER2K — DEBOOG.66" />`,
  `<title>DEBOOGER2K — DEBOOG.67</title>
    <meta name="description" content="DEBOOGER2K (DEBOOG.67) — Local offline HTML, React, full-stack, and backend analysis workspace for preview, visual editing, auditing, comparison, testing, and export." />
    <meta property="og:title" content="DEBOOGER2K — DEBOOG.67" />`
);

replaceExact(
  'DEBOOG_RELEASE constant',
  `const DEBOOG_RELEASE=66, DEBOOG_NAMESPACE=\`deboog\${DEBOOG_RELEASE}:\`, DEBOOG_LABEL=\`DEBOOG.\${DEBOOG_RELEASE}\`;`,
  `const DEBOOG_RELEASE=67, DEBOOG_NAMESPACE=\`deboog\${DEBOOG_RELEASE}:\`, DEBOOG_LABEL=\`DEBOOG.\${DEBOOG_RELEASE}\`;`
);

// ============================================================================
// 2. DEBOOG.67 CSS (Exact DB.95 Audit Error Visuals + Redesigned Score + Drawers + Compare + Preview Fit)
// ============================================================================
const db67Css = `/* DEBOOG.67 Unified Styles: DB.95 Audit Layout, Redesigned Score, Source Analysis, Tools & Compare */
.db67-audit-wrap{display:flex;flex-direction:column;height:100%;min-height:0;background:#ffffff;color:#0F172A;font-size:13px}
.db67-score-band{padding:12px 14px;background:#FFFFFF;border-bottom:1px solid #E2E8F0;display:grid;gap:8px}
.db67-score-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.db67-score-left{display:flex;align-items:baseline;gap:8px;min-width:0}
.db67-score-num{font-size:24px;font-weight:700;letter-spacing:-0.03em;color:#0F172A;font-variant-numeric:tabular-nums;line-height:1}
.db67-score-num.is-good{color:#15803D}
.db67-score-num.is-warn{color:#B45309}
.db67-score-num.is-bad{color:#DC2626}
.db67-score-label{font-size:13px;font-weight:600;color:#334155}
.db67-score-bar{height:5px;border-radius:999px;background:#EEF2F7;overflow:hidden}
.db67-score-bar>span{display:block;height:100%;border-radius:999px;transition:width .25s ease}
.db67-score-meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:13px;color:#475569}
.db67-score-meta strong{color:#0F172A;font-weight:600;font-variant-numeric:tabular-nums}
.db67-score-actions{display:flex;align-items:center;gap:6px;flex-shrink:0}
.db67-btn{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:6px;border:1px solid #CBD5E1;background:#FFFFFF;color:#334155;font-size:13px;font-weight:500;cursor:pointer;line-height:1.25;transition:background .15s,border-color .15s,color .15s}
.db67-btn:hover:not(:disabled){background:#F1F5F9}
.db67-btn:disabled{opacity:.5;cursor:not-allowed}
.db67-btn-primary{background:#6558D3;color:#FFFFFF;border-color:#6558D3}
.db67-btn-primary:hover:not(:disabled){background:#5144BD;border-color:#5144BD}
.db67-btn-return{color:#3459DD;background:#EEF2FF;border-color:#C7D2FE;font-weight:600}
.db67-btn-return:hover:not(:disabled){background:#E0E7FF}
.db67-details-box{border:1px solid #E2E8F0;border-radius:8px;background:#F8FAFC;padding:8px 10px;font-size:13px;color:#334155}
.db67-details-box>summary{cursor:pointer;font-weight:600;color:#334155;user-select:none;list-style:none;display:flex;align-items:center;justify-content:space-between}
.db67-details-box>summary::-webkit-details-marker{display:none}
.db67-details-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px 10px;margin-top:8px;padding-top:8px;border-top:1px solid #E2E8F0}
.db67-kv{display:flex;justify-content:space-between;gap:6px;font-size:13px}
.db67-kv span{color:#64748B}
.db67-kv strong{color:#0F172A;font-variant-numeric:tabular-nums}

/* Exact DB.95 Filter Bar & Issue Groups */
.db95-filter-bar{padding:10px 14px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;display:grid;gap:8px}
.db95-filter-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px}
.db95-filter-group{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.db95-fbtn{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;font-size:13px;font-weight:500;border-radius:6px;border:1px solid #CBD5E1;background:#FFFFFF;color:#334155;cursor:pointer;transition:background .15s,color .15s,border-color .15s}
.db95-fbtn:hover{background:#F1F5F9}
.db95-fbtn.is-all-active{background:#0F172A;color:#FFFFFF;border-color:#0F172A}
.db95-fbtn.is-err{color:#991B1B;border-color:#FECACA}
.db95-fbtn.is-err:hover{background:#FEF2F2}
.db95-fbtn.is-err-active{background:#DC2626;color:#FFFFFF;border-color:#DC2626}
.db95-fbtn.is-warn{color:#92400E;border-color:#FDE68A}
.db95-fbtn.is-warn:hover{background:#FFFBEB}
.db95-fbtn.is-warn-active{background:#D97706;color:#FFFFFF;border-color:#D97706}
.db95-page-btn{padding:3px 9px;font-size:13px;font-weight:500;border-radius:4px;border:1px solid #CBD5E1;background:#FFFFFF;color:#475569;cursor:pointer}
.db95-page-btn:hover{background:#F1F5F9}
.db95-page-btn.is-active{background:#EEF2FF;color:#3459DD;border-color:#3459DD}

.db95-list{flex:1;min-height:0;overflow-y:auto;container-type:inline-size}
.db95-group-head{padding:8px 14px;display:flex;align-items:center;justify-content:space-between;font-size:13px;font-weight:600}
.db95-group-head.is-err{background:#FEF2F2;border-bottom:1px solid #FECACA;color:#991B1B}
.db95-group-head.is-warn{background:#FFFBEB;border-bottom:1px solid #FDE68A;color:#92400E}
.db95-group-title{display:flex;align-items:center;gap:7px}
.db95-group-count{font-weight:500;font-variant-numeric:tabular-nums}

.db95-issue-row{background:#FFFFFF;border-bottom:1px solid #E2E8F0}
.db95-issue-row:last-child{border-bottom:0}
.db95-issue-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;transition:background .12s}
.db95-issue-top:hover{background:#F8FAFC}
.db95-issue-toggle{flex:1;min-width:0;display:flex;align-items:center;gap:8px;text-align:left;background:transparent;border:0;padding:0;cursor:pointer}
.db95-issue-title{font-size:13px;font-weight:600;color:#0F172A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.db95-issue-loc{font-size:13px;color:#64748B;flex-shrink:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.db95-issue-cnt{font-size:13px;font-family:var(--font-mono);color:#475569;font-variant-numeric:tabular-nums;flex-shrink:0}
.db95-issue-actions{display:flex;align-items:center;gap:6px;flex-shrink:0}
.db95-show-btn{display:inline-flex;align-items:center;gap:4px;padding:4px 9px;font-size:13px;font-weight:500;color:#3459DD;background:#FFFFFF;border:1px solid #CBD5E1;border-radius:6px;cursor:pointer}
.db95-show-btn:hover{background:#EEF2FF}
.db95-fix-btn{display:inline-flex;align-items:center;gap:4px;padding:4px 9px;font-size:13px;font-weight:500;color:#15803D;background:#F0FDF4;border:1px solid #BBF7D0;border-radius:6px;cursor:pointer}
.db95-fix-btn:hover:not(:disabled){background:#DCFCE7}
.db95-fix-btn:disabled{opacity:.55;cursor:not-allowed}

.db95-issue-body{padding:6px 14px 14px;background:#F8FAFC;border-top:1px solid #F1F5F9;display:grid;gap:10px}
.db95-grid-4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@container (max-width:440px){.db95-grid-4{grid-template-columns:1fr}}
.db95-box{padding:10px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:6px}
.db95-box-h{font-size:13px;font-weight:600;color:#0F172A;margin-bottom:3px}
.db95-box-p{font-size:13px;color:#334155;line-height:1.4;word-break:break-word}
.db95-tech-bar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
.db95-readmore{font-size:13px;font-weight:600;color:#3459DD;background:transparent;border:0;padding:0;cursor:pointer}
.db95-readmore:hover{text-decoration:underline}
.db95-sub-actions{display:flex;align-items:center;gap:10px}
.db95-link-act{font-size:13px;color:#475569;background:transparent;border:0;padding:0;cursor:pointer}
.db95-link-act:hover{color:#0F172A;text-decoration:underline}
.db95-tech-box{padding:10px 12px;background:#FFFFFF;border:1px solid #CBD5E1;border-radius:6px;font-family:var(--font-mono);font-size:12.5px;color:#1E293B;display:grid;gap:5px;overflow-x:auto}
.db95-tech-box span.k{color:#64748B}
.db95-tech-snip{padding:7px 9px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:4px;overflow-x:auto;white-space:pre-wrap;word-break:break-word}

/* Audit Bottom Repair Bar & Mock Section */
.db67-mock-sec{border-top:1px solid #E2E8F0;padding:12px 14px;background:#FFFFFF;display:grid;gap:8px}
.db67-mock-row{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:8px 10px;border:1px solid #E2E8F0;border-radius:6px;background:#F8FAFC;font-size:13px}
.db67-status-tag{font-size:12px;font-weight:600;padding:2px 7px;border-radius:4px;white-space:nowrap;border:1px solid transparent}
.db67-st-ok{background:#F0FDF4;color:#15803D;border-color:#BBF7D0}
.db67-st-err{background:#FEF2F2;color:#991B1B;border-color:#FECACA}
.db67-st-warn{background:#FFFBEB;color:#92400E;border-color:#FDE68A}
.db67-st-muted{background:#F1F5F9;color:#475569;border-color:#CBD5E1}
.db67-repair-footer{padding:10px 14px;background:#F8FAFC;border-top:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.db67-repair-footer-txt{font-size:13px;color:#334155;min-width:0;flex:1}
.db67-repair-footer-txt strong{color:#0F172A;display:block;font-size:13px}

/* Source Analysis Stage (Backend / SQL / Non-preview) */
.db67-stage{width:100%;height:100%;overflow-y:auto;padding:20px 24px;background:#F8F7FC;color:#0F172A;font-size:13.5px}
.db67-stage-inner{max-width:960px;margin:0 auto;display:grid;gap:14px}
.db67-card{background:#FFFFFF;border:1px solid #E2E8F0;border-radius:10px;padding:14px 16px;display:grid;gap:10px}
.db67-card h3{font-size:14px;font-weight:600;color:#0F172A;margin:0}
.db67-table{width:100%;border-collapse:collapse;font-size:13px}
.db67-table th{text-align:left;padding:7px 9px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;color:#475569;font-weight:600;white-space:nowrap}
.db67-table td{padding:7px 9px;border-bottom:1px solid #F1F5F9;color:#1E293B;vertical-align:top}
.db67-table tr:last-child td{border-bottom:0}

/* Tools Drawers & Full-Width Compare Modal */
.db67-drawer-panel{display:flex;flex-direction:column;height:100%;min-height:0;background:#FFFFFF;font-size:13px;color:#0F172A}
.db67-drawer-head{padding:12px 14px;border-bottom:1px solid #E2E8F0;background:#FFFFFF;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.db67-drawer-head h2{font-size:15px;font-weight:700;color:#0F172A;margin:0}
.db67-drawer-body{flex:1;min-height:0;overflow-y:auto;padding:12px 14px;display:grid;gap:12px;align-content:start}
.db67-sec{border:1px solid #E2E8F0;border-radius:8px;background:#FFFFFF;overflow:hidden}
.db67-sec-h{padding:8px 12px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;display:flex;align-items:center;justify-content:space-between;font-weight:600;font-size:13px;color:#0F172A}
.db67-sec-b{padding:10px 12px;display:grid;gap:8px}
.db67-compare-backdrop{position:fixed;inset:0;z-index:85;background:rgba(10,15,28,.42);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px}
.db67-compare-shell{width:min(96vw,1380px);height:min(90vh,860px);background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;box-shadow:0 24px 64px rgba(10,15,28,.24);display:flex;flex-direction:column;overflow:hidden;font-size:13px;color:#0F172A}
.db67-compare-scroll{flex:1;min-height:0;overflow:auto;padding:14px 16px;display:grid;gap:14px;align-content:start}
.db67-proj-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 7px;border-radius:5px;background:#F3F1FF;color:#5144BD;font-size:11.5px;font-weight:600;margin-left:6px}
.db67-demo-banner{padding:7px 14px;background:#FFFBEB;border-bottom:1px solid #FDE68A;color:#92400E;font-size:13px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}

/* Preview Right-Edge Fit & Drawer Separation Safety (Phase 6.3) */
.studio-viewer-workspace{min-width:0;max-width:100%}
.studio-stage,.studio-stage-inner{min-width:0;max-width:100%}`;

replaceRange(
  'Inject DEBOOG.67 CSS',
  '/* DEBOOG.66 Mock Data & Diagnostics Styles */',
  '</style>',
  db67Css + '\n'
);

// ============================================================================
// 3. UNIFIED DEBOOG.67 ENGINE MODULE (Phases 1-10 & 12)
//    Replaces db64RunMockDataTest cleanly with one shared engine module.
// ============================================================================
const db67EngineCode = `
/* ==================== DEBOOG.67 UNIFIED ENGINE MODULE ==================== */
const db67ResultStore = new Map();
function db67RevKey(project) {
  if (!project) return 'none';
  return String(project.id || 'p') + '|' + String(project.editRevision || 'orig');
}
function db67StoreGet(project, slot) {
  const rec = db67ResultStore.get(db67RevKey(project));
  return rec ? rec[slot] : undefined;
}
function db67StoreSet(project, slot, value) {
  if (!project) return value;
  const k = db67RevKey(project);
  let rec = db67ResultStore.get(k);
  if (!rec) {
    rec = {};
    db67ResultStore.set(k, rec);
    while (db67ResultStore.size > 24) db67ResultStore.delete(db67ResultStore.keys().next().value);
  }
  rec[slot] = value;
  return value;
}

function db67HashText(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function db67HumanLabel(raw) {
  return String(raw || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[._/-]+/g, ' ')
    .replace(/\\s+/g, ' ')
    .trim();
}

function db67CleanActionSentence(rawLabel, verbHint) {
  let clean = String(rawLabel || '').replace(/\\s+/g, ' ').trim();
  if (!clean) return '';
  if (/^[a-z]+[A-Z][A-Za-z0-9]*$/.test(clean)) clean = db67HumanLabel(clean);
  if (clean.length > 90) clean = clean.slice(0, 87).trim() + '...';
  if (verbHint && !new RegExp('^' + verbHint + '\\\\b', 'i').test(clean)) {
    clean = verbHint + ' ' + clean.charAt(0).toLowerCase() + clean.slice(1);
  }
  clean = clean.charAt(0).toUpperCase() + clean.slice(1);
  return /[.!?]$/.test(clean) ? clean : clean + '.';
}

/* ---------- PHASE 2: SOURCE, FRONTEND/BACKEND & BUSINESS RULES ANALYSIS ---------- */
function db67AnalyzeProjectSource(project) {
  if (!project || !project.files) {
    return {
      projectType: 'unknown',
      projectTypeLabel: 'Unknown Project',
      typeExplanation: 'No files were available to inspect.',
      hasFrontend: false,
      hasBackend: false,
      hasDatabase: false,
      hasConfig: false,
      modules: [],
      apiRoutes: [],
      dbTables: [],
      authRules: [],
      jobs: [],
      businessRules: [],
      frontendCalls: [],
      connections: { matched: [], frontendOnly: [], backendOnly: [] },
      dependencies: [],
      unsupportedFiles: [],
      staticIssues: [],
      timestamp: Date.now()
    };
  }
  const cached = db67StoreGet(project, 'sourceAnalysis');
  if (cached) return cached;

  const files = project.files || {};
  const paths = Object.keys(files).sort();
  const textExt = /\\.(?:html?|css|scss|less|jsx?|tsx?|mjs|cjs|mts|cts|json|sql|py|go|rb|php|java|cs|rs|ya?ml|toml|env|txt|md|xml|svg)$/i;
  const supportedStaticExt = /\\.(?:html?|css|jsx?|tsx?|mjs|cjs|mts|cts|json|sql|py|ya?ml|toml|svg)$/i;
  const assetExt = /\\.(?:png|jpe?g|webp|gif|bmp|avif|ico|svg|woff2?|ttf|otf|eot|mp3|mp4|webm|ogg|wav|pdf)$/i;

  let hasFrontend = false, hasBackend = false, hasDatabase = false, hasConfig = false, hasAssets = false;
  const modulesMap = new Map();
  const apiRoutes = [];
  const dbTables = [];
  const authRules = [];
  const jobs = [];
  const businessRules = [];
  const frontendCalls = [];
  const dependencies = [];
  const unsupportedFiles = [];
  const staticIssues = [];
  const seenRule = new Set();

  let pkg = null;
  if (files['package.json'] && !files['package.json'].isBinary) {
    try { pkg = JSON.parse(files['package.json'].content); } catch {}
  }
  const allDeps = { ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}) };
  for (const [depName, depVer] of Object.entries(allDeps)) {
    const isDev = !!(pkg?.devDependencies && pkg.devDependencies[depName] && !pkg.dependencies?.[depName]);
    dependencies.push({ name: depName, version: String(depVer || ''), scope: isDev ? 'dev' : 'runtime' });
  }
  if (allDeps.react || allDeps['react-dom'] || allDeps.vite || allDeps.next || allDeps.vue || allDeps.svelte) hasFrontend = true;
  if (allDeps.express || allDeps.fastify || allDeps.koa || allDeps['@nestjs/core'] || allDeps.hono || allDeps.pg || allDeps.mysql2 || allDeps.prisma || allDeps['@prisma/client'] || allDeps.drizzle || allDeps['drizzle-orm'] || allDeps.mongoose || allDeps.sequelize) hasBackend = true;

  const ensureModule = (name, side, file) => {
    const key = side + ':' + name;
    if (!modulesMap.has(key)) modulesMap.set(key, { name, side, files: [], actions: [], routes: [], tables: [] });
    const mod = modulesMap.get(key);
    if (file && !mod.files.includes(file)) mod.files.push(file);
    return mod;
  };

  for (const p of paths) {
    const f = files[p];
    if (!f) continue;
    const lower = p.toLowerCase();
    const isVendor = /(?:^|\\/)(?:node_modules|vendor|dist\\/assets)\\//.test(lower);
    if (assetExt.test(lower)) hasAssets = true;
    if (/\\.(?:json|ya?ml|toml|env|ini|conf|config\\.[jt]s)$/i.test(lower) || /(?:^|\\/)(?:package\.json|tsconfig\.json|vite\.config|next\.config|dockerfile|docker-compose)/i.test(lower)) {
      hasConfig = true;
    }
    if (/\\.sql$/i.test(lower) || /schema\\.(?:prisma|ts|js|sql)$/i.test(lower)) hasDatabase = true;

    if (f.isBinary) {
      if (!assetExt.test(lower)) {
        unsupportedFiles.push({ path: p, reason: 'Binary file format cannot be inspected as source code in the browser.' });
      }
      continue;
    }
    const content = String(f.content || '');
    if (!supportedStaticExt.test(lower) && !/\\.(?:md|txt|env|gitignore|lock|css|scss)$/i.test(lower)) {
      unsupportedFiles.push({ path: p, reason: 'Language or file format is only partially inspectable without its native compiler.' });
    }
    if (isVendor) continue;

    const isHtml = /\\.html?$/i.test(lower);
    const isJsTs = /\\.(?:[cm]?[jt]sx?)$/i.test(lower);
    const isPy = /\\.py$/i.test(lower);
    const isSql = /\\.sql$/i.test(lower);
    const isJson = /\\.json$/i.test(lower);

    const looksBackendFile =
      /(?:^|\\/)(?:server|backend|api|routes|controllers|services|models|middleware|workers|jobs|cron|db|database)\b/i.test(lower) ||
      /(?:from\\s+['"](?:express|fastify|koa|hono|node:|fs|http|https|pg|mysql2?|sqlite3|better-sqlite3|mongoose|@prisma\\/client|drizzle-orm)['"]|require\\s*\\(\\s*['"](?:express|fastify|koa|fs|http|pg|mysql|sqlite3|mongoose)['"]|app\\.(?:get|post|put|patch|delete)\\s*\\(|router\\.(?:get|post|put|patch|delete)\\s*\\(|@(?:app|router)\\.(?:get|post|put|patch|delete|route)\\s*\\()/i.test(content);

    const looksFrontendFile =
      isHtml || /\\.(?:jsx|tsx|css)$/i.test(lower) ||
      /(?:^|\\/)(?:src\\/components|src\\/pages|src\\/views|public|client|frontend)\\//i.test(lower) ||
      /(?:document\\.(?:getElementById|querySelector|createElement)|from\\s+['"]react['"]|createRoot\\s*\\()/i.test(content);

    if (looksFrontendFile) hasFrontend = true;
    if (looksBackendFile) hasBackend = true;

    const side = looksBackendFile && looksFrontendFile ? 'shared' : looksBackendFile ? 'backend' : looksFrontendFile ? 'frontend' : isSql ? 'backend' : 'shared';
    const baseModName = db67HumanLabel(p.split('/').slice(-2).join(' ').replace(/\\.[^.]+$/, '')) || p;

    // 1) Extract Backend API routes (Express/Fastify/Koa/Hono/Next API/Python Flask-FastAPI)
    if (looksBackendFile || isPy || /\\/api\\//i.test(lower)) {
      const mod = ensureModule(baseModName, 'backend', p);
      const routeRe = /(?:app|router|server|fastify|api)\\.(get|post|put|patch|delete|all)\\s*\\(\\s*['"\`]([^'"\`]+)['"\`]/gi;
      let m;
      while ((m = routeRe.exec(content)) !== null) {
        const line = content.slice(0, m.index).split('\\n').length;
        const method = m[1].toUpperCase();
        const routePath = m[2];
        apiRoutes.push({ method, path: routePath, file: p, line, module: mod.name });
        mod.routes.push(method + ' ' + routePath);
      }
      const pyRouteRe = /@(?:app|router|bp)\\.(get|post|put|patch|delete|route)\\s*\\(\\s*['"]([^'"]+)['"]/gi;
      while ((m = pyRouteRe.exec(content)) !== null) {
        const line = content.slice(0, m.index).split('\\n').length;
        const method = m[1].toUpperCase() === 'ROUTE' ? 'ANY' : m[1].toUpperCase();
        apiRoutes.push({ method, path: m[2], file: p, line, module: mod.name });
        mod.routes.push(method + ' ' + m[2]);
      }
      if (/\\/api\\/.*\\.(?:ts|js)$/i.test(lower)) {
        const nextMethodRe = /export\\s+(?:async\\s+)?function\\s+(GET|POST|PUT|PATCH|DELETE)\\b/g;
        while ((m = nextMethodRe.exec(content)) !== null) {
          const line = content.slice(0, m.index).split('\\n').length;
          const inferred = '/' + p.replace(/^src\\//, '').replace(/^(?:app|pages)\\//, '').replace(/\\/route\\.[jt]s$/, '').replace(/\\.[jt]s$/, '');
          apiRoutes.push({ method: m[1], path: inferred, file: p, line, module: mod.name });
          mod.routes.push(m[1] + ' ' + inferred);
        }
      }
    }

    // 2) Extract Database tables / models (SQL, Prisma, Drizzle, Mongoose)
    if (isSql || /CREATE\\s+TABLE|pgTable|sqliteTable|mysqlTable|model\\s+[A-Z]|mongoose\\.model|define\\s*\\(/i.test(content)) {
      const sqlRe = /CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?["'\`]?([a-zA-Z0-9_.-]+)["'\`]?\\s*\\(([^;]{1,2000})\\)/gi;
      let m;
      while ((m = sqlRe.exec(content)) !== null) {
        hasDatabase = true;
        const line = content.slice(0, m.index).split('\\n').length;
        const cols = m[2].split(',').map(s => s.trim().split(/\\s+/)[0]).filter(c => c && !/^(?:PRIMARY|FOREIGN|UNIQUE|CONSTRAINT|CHECK|INDEX)$/i.test(c)).slice(0, 20);
        dbTables.push({ name: m[1], kind: 'SQL Table', columns: cols, file: p, line });
        ensureModule('Database Schema', 'backend', p).tables.push(m[1]);
      }
      const ormRe = /(?:pgTable|sqliteTable|mysqlTable)\\s*\\(\\s*['"]([^'"]+)['"]/g;
      while ((m = ormRe.exec(content)) !== null) {
        hasDatabase = true;
        const line = content.slice(0, m.index).split('\\n').length;
        dbTables.push({ name: m[1], kind: 'ORM Table', columns: [], file: p, line });
        ensureModule('Database Schema', 'backend', p).tables.push(m[1]);
      }
      const prismaRe = /^\\s*model\\s+([A-Za-z0-9_]+)\\s*\\{/gm;
      while ((m = prismaRe.exec(content)) !== null) {
        hasDatabase = true;
        const line = content.slice(0, m.index).split('\\n').length;
        dbTables.push({ name: m[1], kind: 'Prisma Model', columns: [], file: p, line });
        ensureModule('Database Schema', 'backend', p).tables.push(m[1]);
      }
    }

    // 3) Extract Auth / Roles / Permissions
    if (/(?:jwt|passport|bcrypt|argon2|session|oauth|requireAuth|isAuthenticated|verifyToken|authorize|checkRole|role\\s*===|roles\\.includes|passwordReset|forgotPassword|resetPassword)/i.test(content)) {
      const authPatterns = [
        { re: /(?:jwt\\.verify|verifyToken|passport\\.authenticate|requireAuth|isAuthenticated)/i, label: 'Checks user login or session token before allowing access' },
        { re: /(?:role\\s*===\\s*['"]([a-zA-Z0-9_-]+)['"]|roles\\.includes\\s*\\(\\s*['"]([a-zA-Z0-9_-]+)['"])/gi, label: 'Enforces role-based permission checks' },
        { re: /(?:forgot[-_ ]?password|reset[-_ ]?password|passwordReset)/i, label: 'Includes password reset flow' },
        { re: /(?:oauth|googleAuth|signInWithPopup|signInWithRedirect)/i, label: 'Supports external OAuth sign-in' },
        { re: /(?:bcrypt|argon2|scrypt|pbkdf2)/i, label: 'Hashes user passwords on the server' }
      ];
      for (const ap of authPatterns) {
        const hit = content.match(ap.re);
        if (hit) {
          const idx = content.search(ap.re);
          const line = idx >= 0 ? content.slice(0, idx).split('\\n').length : 1;
          authRules.push({ description: ap.label, side, file: p, line, evidence: String(hit[0]).slice(0, 80) });
        }
      }
    }

    // 4) Extract Background Jobs / Cron / Queues
    const jobRe = /(?:cron\\.schedule|setInterval|agenda\\.define|queue\\.process|new\\s+Worker)\\s*\\(\\s*['"\`]?([^'"\`,)]{1,60})/gi;
    let jm;
    while ((jm = jobRe.exec(content)) !== null) {
      if (looksBackendFile) {
        const line = content.slice(0, jm.index).split('\\n').length;
        jobs.push({ name: jm[1].trim(), file: p, line });
        ensureModule('Background Jobs', 'backend', p).actions.push('Runs scheduled or queued task: ' + jm[1].trim());
      }
    }

    // 5) Extract Business Rules & Exact Threshold Values
    const ruleRe = /(?:const|let|var|export\\s+const)\\s+([A-Z][A-Z0-9_]{2,40}|(?:max|min|default|limit|rate|timeout|retry|tax|fee|discount|pageSize|ttl)[A-Za-z0-9_]*)\\s*=\\s*([0-9]+(?:\\.[0-9]+)?(?:\\s*\\*\\s*[0-9]+)*|['"][^'"\\n]{1,40}['"])/g;
    let rm;
    while ((rm = ruleRe.exec(content)) !== null) {
      const name = rm[1], val = rm[2].trim();
      if (/^(?:MAX|MIN|LIMIT|RATE|TIMEOUT|RETRY|TAX|FEE|DISCOUNT|PAGE|TTL|PRICE|QUOTA|ROLE|ALLOWED|PASSWORD|SESSION|EXPIR|UPLOAD|FILE_SIZE)/i.test(name)) {
        const key = name + '=' + val + '@' + p;
        if (!seenRule.has(key)) {
          seenRule.add(key);
          const line = content.slice(0, rm.index).split('\\n').length;
          businessRules.push({ name, label: db67HumanLabel(name), value: val, side, file: p, line });
        }
      }
    }

    // 6) Extract Frontend -> Backend API calls
    if (looksFrontendFile) {
      const fetchRe = /(?:fetch|axios\\.(?:get|post|put|patch|delete)|api\\.(?:get|post|put|patch|delete))\\s*\\(\\s*['"\`]([^'"\`\\s]{2,160})['"\`]/gi;
      let fm;
      while ((fm = fetchRe.exec(content)) !== null) {
        const url = fm[1];
        if (!/^(?:\\/api\\/|https?:\\/\\/|\\/auth\\/|\\/graphql)/i.test(url)) continue;
        const line = content.slice(0, fm.index).split('\\n').length;
        frontendCalls.push({ endpoint: url, file: p, line });
      }
    }

    // 7) Static checks for backend / JSON / SQL files (never pretend these are live backend runs)
    if (isJson && !isVendor) {
      try { JSON.parse(content); } catch (err) {
        staticIssues.push({
          id: 'db67-json-' + p,
          severity: 'error',
          category: 'code-errors',
          file: p,
          module: baseModName,
          title: 'Invalid JSON syntax in ' + p.split('/').pop(),
          whatHappened: 'The JSON file could not be read because of a syntax mistake.',
          whereIsIt: p,
          whyItMatters: 'Configuration or data stored in this file will fail to load.',
          howToFix: 'Fix the syntax error reported in the technical evidence below.',
          evidence: String(err?.message || 'JSON parse error')
        });
      }
    }
    if (isSql) {
      const openP = (content.match(/\\(/g) || []).length;
      const closeP = (content.match(/\\)/g) || []).length;
      if (openP !== closeP) {
        staticIssues.push({
          id: 'db67-sql-paren-' + p,
          severity: 'error',
          category: 'code-errors',
          file: p,
          module: 'Database Schema',
          title: 'Unmatched parentheses in SQL file',
          whatHappened: 'The SQL file has ' + openP + ' opening and ' + closeP + ' closing parentheses.',
          whereIsIt: p,
          whyItMatters: 'Database migrations or queries in this file will fail to run.',
          howToFix: 'Balance the opening and closing parentheses in ' + p + '.',
          evidence: 'Found ' + openP + ' "(" vs ' + closeP + ' ")" in ' + p
        });
      }
    }
    if (looksBackendFile && isJsTs && typeof hj === 'function') {
      try {
        const parsed = hj(content, p);
        if (parsed?.errors?.length) {
          staticIssues.push({
            id: 'db67-backend-syntax-' + p,
            severity: 'error',
            category: 'code-errors',
            file: p,
            line: parsed.errors[0]?.line || 1,
            module: baseModName,
            title: 'Syntax error in backend file ' + p.split('/').pop(),
            whatHappened: 'The server source file has a syntax error and cannot parse cleanly.',
            whereIsIt: p + (parsed.errors[0]?.line ? ' (line ' + parsed.errors[0].line + ')' : ''),
            whyItMatters: 'The backend service will crash on startup until this syntax error is fixed.',
            howToFix: 'Open ' + p + ' and fix the syntax error near line ' + (parsed.errors[0]?.line || 1) + '.',
            evidence: String(parsed.errors[0]?.message || 'Parse error')
          });
        }
      } catch {}
    }
  }

  // Match Frontend calls <-> Backend routes
  const normRoute = s => String(s || '').replace(/^https?:\\/\\/[^/]+/i, '').replace(/\\?.*$/, '').replace(/:[a-zA-Z0-9_]+/g, ':param').replace(/\\$\\{[^}]+\\}/g, ':param').replace(/\\/+$/, '') || '/';
  const matched = [], frontendOnly = [], backendOnly = [];
  const matchedBackendIdx = new Set();
  for (const fc of frontendCalls) {
    const nf = normRoute(fc.endpoint);
    const idx = apiRoutes.findIndex(r => normRoute(r.path) === nf);
    if (idx >= 0) {
      matchedBackendIdx.add(idx);
      matched.push({ frontend: fc, backend: apiRoutes[idx] });
    } else {
      frontendOnly.push({
        ...fc,
        note: hasBackend ? 'No matching route found in the uploaded backend files.' : 'Backend files were not included in this upload; this endpoint may live on an external server.'
      });
    }
  }
  apiRoutes.forEach((r, idx) => {
    if (!matchedBackendIdx.has(idx)) {
      backendOnly.push({
        ...r,
        note: hasFrontend ? 'No direct call to this endpoint was found in the uploaded frontend files.' : 'Frontend files were not included in this upload.'
      });
    }
  });

  // Determine clear project type
  let projectType = 'unknown', projectTypeLabel = 'Unknown', typeExplanation = 'Could not clearly identify the project type from the uploaded files.';
  if (project.kind === 'image') {
    projectType = 'image'; projectTypeLabel = 'Image Design'; typeExplanation = 'Uploaded image asset ready for visual and Design inspection.';
  } else if (hasFrontend && hasBackend) {
    projectType = 'fullstack'; projectTypeLabel = 'Full-Stack'; typeExplanation = 'Contains both browser UI files and backend server or API source files.';
  } else if (hasBackend && !hasFrontend) {
    projectType = 'backend'; projectTypeLabel = 'Backend Only'; typeExplanation = 'Contains server, API, or service code without a browser UI. Opened in Source Analysis.';
  } else if (hasDatabase && !hasFrontend && !hasBackend) {
    projectType = 'database'; projectTypeLabel = 'Database / SQL'; typeExplanation = 'Contains SQL schema or migration files. Opened in Source Analysis.';
  } else if (hasFrontend) {
    projectType = 'frontend'; projectTypeLabel = 'Frontend Only'; typeExplanation = 'Contains browser UI files (HTML, CSS, JS, or React).';
  } else if (hasConfig && !hasAssets) {
    projectType = 'config'; projectTypeLabel = 'Configuration'; typeExplanation = 'Contains configuration files (JSON, YAML, TOML, or settings). Opened in Source Analysis.';
  } else if (hasAssets && !hasConfig) {
    projectType = 'assets'; projectTypeLabel = 'Assets Only'; typeExplanation = 'Contains static asset files (images, fonts, or media).';
  } else if (paths.length > 0) {
    projectType = 'mixed'; projectTypeLabel = 'Mixed Files'; typeExplanation = 'Contains mixed files without a single standard frontend or backend entry point.';
  }

  return db67StoreSet(project, 'sourceAnalysis', {
    projectType,
    projectTypeLabel,
    typeExplanation,
    hasFrontend,
    hasBackend,
    hasDatabase,
    hasConfig,
    modules: Array.from(modulesMap.values()),
    apiRoutes,
    dbTables,
    authRules,
    jobs,
    businessRules,
    frontendCalls,
    connections: { matched, frontendOnly, backendOnly },
    dependencies,
    unsupportedFiles,
    staticIssues,
    timestamp: Date.now()
  });
}

/* ---------- PHASE 5: LOGIN DETECTION & ISOLATED LOCAL DEMO ---------- */
function db67DetectAuth(project) {
  if (!project || !project.files) return { hasLogin: false, methods: [], protectedRoutes: [], loginFiles: [], roles: [], hasPasswordReset: false, note: 'No project loaded.' };
  const cached = db67StoreGet(project, 'auth');
  if (cached) return cached;

  const files = project.files || {};
  const methods = new Set();
  const roles = new Set();
  const loginFiles = [];
  let hasPasswordReset = false;
  let hasLoginForm = false;

  for (const [p, f] of Object.entries(files)) {
    if (!f || f.isBinary) continue;
    const text = String(f.content || '');
    const lower = p.toLowerCase();
    const isAuthFile = /(?:login|signin|sign-in|auth|register|signup|account|guard|protected)/i.test(lower);
    const hasPwdInput = /type\\s*=\\s*['"]password['"]/i.test(text);
    const hasAuthWords = /\\b(?:sign\\s*in|log\\s*in|authenticate|forgot\\s*password|reset\\s*password|requireAuth|ProtectedRoute|AuthProvider|useAuth)\\b/i.test(text);
    if (hasPwdInput || (isAuthFile && hasAuthWords)) {
      hasLoginForm = true;
      loginFiles.push(p);
    }
    if (/type\\s*=\\s*['"]password['"]/i.test(text)) methods.add('Email / Password');
    if (/(?:signInWithGoogle|google\\s*login|oauth|auth0|clerk|supabase\\.auth|firebase\\/auth)/i.test(text)) methods.add('OAuth / External Provider');
    if (/(?:magic\\s*link|otp|two-factor|2fa|passkey|webauthn)/i.test(text)) methods.add('OTP / Passkey');
    if (/(?:forgot[-_ ]?password|reset[-_ ]?password|passwordReset)/i.test(text)) hasPasswordReset = true;
    for (const m of text.matchAll(/\\brole\\s*===?\\s*['"]([a-zA-Z0-9_-]{2,24})['"]/g)) roles.add(m[1]);
  }

  const protectedRoutes = (project.routes || []).filter(r => r.requiresExternalAuth).map(r => ({ path: r.path, label: r.label, reason: r.authReason || 'Protected route' }));
  const hasLogin = hasLoginForm || protectedRoutes.length > 0;
  return db67StoreSet(project, 'auth', {
    hasLogin,
    methods: Array.from(methods),
    protectedRoutes,
    loginFiles,
    roles: Array.from(roles),
    hasPasswordReset,
    canLocalDemo: hasLogin && !['backend', 'database', 'config', 'image', 'unsupported'].includes(project.kind),
    note: hasLogin
      ? 'Login screen or protected routes detected. Original mode preserves real authentication. Hide Login opens a separate isolated local preview with network calls blocked.'
      : 'No login screen or protected routes were detected in this project.'
  });
}

function db67BuildDemoHtml(project, activeRoute) {
  const build = sM(project, activeRoute || project.entryFile || '/', 'demo_' + Date.now(), false, { isolatedTestMode: true });
  if (!build || !build.html) return { ok: false, error: 'Could not build an isolated local preview for this project. Open Source Analysis to inspect the files safely.' };
  const demoGuardScript = \`<script data-deboog-demo-guard="1">(function(){
    try{
      var blocked=function(url){return Promise.reject(new Error('Blocked in DEBOOG local demo mode: '+String(url||'')));};
      window.fetch=function(u){var s=String(u||'');if(/^data:|^blob:/i.test(s))return Promise.resolve(new Response(''));return blocked(s);};
      if(window.XMLHttpRequest){var oOpen=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){this.__dbDemoBlocked=!/^data:|^blob:/i.test(String(u||''));return oOpen.apply(this,arguments);};var oSend=XMLHttpRequest.prototype.send;XMLHttpRequest.prototype.send=function(){if(this.__dbDemoBlocked){this.dispatchEvent(new Event('error'));return;}return oSend.apply(this,arguments);};}
      document.addEventListener('DOMContentLoaded',function(){
        var forms=document.querySelectorAll('form');
        forms.forEach(function(f){
          if(f.querySelector('input[type="password"]')){
            var parent=f.closest('[role="dialog"],.modal,.login-overlay,.auth-overlay,.login-screen,.auth-screen');
            if(parent && parent!==document.body){parent.setAttribute('data-demo-hidden-login','1');parent.style.display='none';}
            else if(f!==document.body && document.body.children.length>1){f.setAttribute('data-demo-hidden-login','1');f.style.display='none';}
          }
        });
      });
    }catch(e){}
  })();<\\/script>\`;
  const demoHtml = build.html.includes('<head>')
    ? build.html.replace('<head>', '<head>' + demoGuardScript)
    : demoGuardScript + build.html;
  return { ok: true, html: demoHtml, build };
}

async function db67ExportDemo(project, activeRoute) {
  const built = db67BuildDemoHtml(project, activeRoute);
  if (!built.ok) return { ok: false, summary: built.error };
  const cleanHtml = built.html.replace(/\\s+data-deboog-(?:ui|bridge|src|html-src|runtime-style|project-storage|scrollbars|scroll-[xy]|layout-only|preview-blocked|remote-css|project-css|runtime|app)="[^"]*"/gi, '');
  const banner = '<!-- LOCAL DEMO EXPORT — Network calls blocked. Original login and credentials are not included. -->\\n';
  const blob = new Blob([banner + cleanHtml], { type: 'text/html;charset=utf-8' });
  const filename = DM(project.name) + '-local-demo.html';
  OM(blob, filename);
  return { ok: true, filename, bytes: blob.size, summary: 'Exported isolated local demo: ' + filename + ' (network calls blocked; original project untouched).' };
}

/* ---------- PHASE 6: AUTOMATIC ASSET INVENTORY & TESTS ---------- */
function db67AnalyzeAssets(project, audits = {}, build = null) {
  if (!project || !project.files) return { items: [], missing: [], duplicates: [], external: [], unusedCandidates: [], vendorCount: 0, summary: { passed: 0, failed: 0, blocked: 0, notTested: 0, total: 0 } };
  const cached = db67StoreGet(project, 'assets');
  if (cached) return cached;

  const files = project.files || {};
  const paths = Object.keys(files).sort();
  const assetRe = /\\.(?:png|jpe?g|webp|svg|gif|bmp|avif|ico|woff2?|ttf|otf|eot|css|scss|less|m?js|cjs|tsx?|json|mp3|mp4|webm|ogg|wav|webmanifest|manifest)$/i;
  const imgRe = /\\.(?:png|jpe?g|webp|svg|gif|bmp|avif|ico)$/i;
  const fontRe = /\\.(?:woff2?|ttf|otf|eot)$/i;
  const mediaRe = /\\.(?:mp3|mp4|webm|ogg|wav)$/i;
  const vendorRe = /(?:^|\\/)(?:node_modules|vendor)\\//i;

  const refMap = new Map(); // normalizedPath -> Set of referring files
  const externalRefs = [];
  const dynamicRefFiles = new Set();

  const addRef = (target, fromFile) => {
    if (!target) return;
    const clean = target.split(/[?#]/)[0].trim();
    if (!clean || clean.startsWith('data:') || clean.startsWith('blob:') || clean.startsWith('#') || clean.startsWith('mailto:') || clean.startsWith('tel:') || clean.startsWith('javascript:')) return;
    if (/^(?:https?:)?\\/\\//i.test(clean)) {
      externalRefs.push({ url: clean, from: fromFile, status: 'Blocked', reason: 'External asset URL is not verified offline and may be blocked or unavailable.' });
      return;
    }
    const baseDir = fromFile.includes('/') ? fromFile.slice(0, fromFile.lastIndexOf('/') + 1) : '';
    let resolved = clean.startsWith('/') ? clean.slice(1) : baseDir + clean;
    const segs = [];
    for (const part of resolved.split('/')) {
      if (!part || part === '.') continue;
      if (part === '..') segs.pop();
      else segs.push(part);
    }
    const norm = segs.join('/');
    if (!refMap.has(norm)) refMap.set(norm, new Set());
    refMap.get(norm).add(fromFile);
  };

  for (const p of paths) {
    const f = files[p];
    if (!f || f.isBinary) continue;
    const txt = String(f.content || '');
    // HTML src / href / poster
    for (const m of txt.matchAll(/\\b(?:src|href|poster|data-src)\\s*=\\s*['"]([^'"]+)['"]/gi)) addRef(m[1], p);
    // CSS url(...)
    for (const m of txt.matchAll(/url\\(\\s*['"]?([^'")\\s]+)['"]?\\s*\\)/gi)) addRef(m[1], p);
    // JS/TS static relative imports
    for (const m of txt.matchAll(/(?:import\\s+(?:[^'"]+from\\s+)?|require\\s*\\(\\s*)['"]([./][^'"]+)['"]/g)) addRef(m[1], p);
    // Dynamic refs detector
    if (/(?:src|href)\\s*=\\s*\\{[^}]*\\$\\{|url\\(\\s*\\$\\{|import\\s*\\([^'"]/i.test(txt)) dynamicRefFiles.add(p);
  }

  const hashToPaths = new Map();
  const items = [];
  let vendorCount = 0;

  for (const p of paths) {
    const f = files[p];
    if (!f || !assetRe.test(p)) continue;
    const isVendor = vendorRe.test(p);
    if (isVendor) vendorCount++;
    const kind = imgRe.test(p) ? 'Image' : fontRe.test(p) ? 'Font' : mediaRe.test(p) ? 'Media' : /\\.css$/i.test(p) ? 'Stylesheet' : /\\.json$|manifest/i.test(p) ? 'JSON / Manifest' : 'Script / Module';
    const hash = db67HashText(f.content);
    if (!hashToPaths.has(hash)) hashToPaths.set(hash, []);
    hashToPaths.get(hash).push(p);

    let status = 'Passed';
    let reason = 'File exists and passed local format checks.';
    const size = Number(f.size || String(f.content || '').length || 0);
    if (size === 0) {
      status = 'Failed';
      reason = 'File is empty (0 bytes).';
    } else if (/\\.json$/i.test(p) && !f.isBinary) {
      try { JSON.parse(f.content); } catch (e) { status = 'Failed'; reason = 'Invalid JSON: ' + (e?.message || 'parse error'); }
    } else if (/\\.svg$/i.test(p) && !f.isBinary && !/<svg\\b/i.test(f.content)) {
      status = 'Failed';
      reason = 'SVG file does not contain a valid <svg> root tag.';
    } else if (fontRe.test(p) || mediaRe.test(p)) {
      status = 'Not Tested';
      reason = 'File is present (' + Math.max(1, Math.round(size / 1024)) + ' KB). Full binary media/font decode requires live browser playback.';
    }

    const refs = Array.from(refMap.get(p) || []);
    items.push({ path: p, kind, size, status, reason, vendor: isVendor, referencedBy: refs, hash, exportKept: true });
  }

  // Missing referenced local assets (check exact + common extensions for JS/TS)
  const missing = [];
  const seenMissing = new Set();
  for (const [target, fromSet] of refMap.entries()) {
    const hasExact = !!files[target] || !!files['public/' + target];
    const hasJsExt = ['.ts', '.tsx', '.js', '.jsx', '.css', '.json'].some(ext => !!files[target + ext] || !!files[target + '/index' + ext]);
    if (!hasExact && !hasJsExt && /\\.[a-z0-9]{2,6}$/i.test(target) && !/^(?:api|auth)\\//i.test(target)) {
      if (seenMissing.has(target)) continue;
      seenMissing.add(target);
      missing.push({
        path: target,
        referencedBy: Array.from(fromSet),
        status: 'Failed',
        reason: 'Referenced local asset was not found in the uploaded project files.'
      });
    }
  }

  const duplicates = [];
  for (const [hash, list] of hashToPaths.entries()) {
    if (list.length > 1) duplicates.push({ hash, files: list });
  }

  const unusedCandidates = items.filter(it => !it.vendor && it.referencedBy.length === 0 && !/^(?:index\.html|package\.json|tsconfig\.json|vite\.config|src\\/main\.|src\\/index\.|src\\/App\.)/i.test(it.path))
    .map(it => ({ path: it.path, kind: it.kind, note: dynamicRefFiles.size ? 'No static reference found, but this project uses dynamic paths. Confirm before deleting.' : 'No static reference found. Check runtime or build config before deleting.' }));

  const summary = {
    total: items.length + missing.length,
    passed: items.filter(x => x.status === 'Passed').length,
    failed: items.filter(x => x.status === 'Failed').length + missing.length,
    blocked: externalRefs.length,
    notTested: items.filter(x => x.status === 'Not Tested').length
  };

  return db67StoreSet(project, 'assets', {
    items,
    missing,
    duplicates,
    external: externalRefs,
    unusedCandidates,
    vendorCount,
    summary,
    timestamp: Date.now()
  });
}

/* ---------- PHASE 3: FULL PAGE-BY-PAGE FEATURES INVENTORY ---------- */
function db67ExtractFeatures(project, audits = {}, testReport = null) {
  if (!project) return { frontend: [], backend: [], shared: [], issues: [], summary: { total: 0, frontend: 0, backend: 0, shared: 0 }, limits: [] };
  const cached = db67StoreGet(project, 'features');
  if (cached) return cached;

  const srcAnalysis = db67AnalyzeProjectSource(project);
  const authInfo = db67DetectAuth(project);
  const files = project.files || {};
  const frontendGroups = new Map(); // pageName -> Map(sectionName -> FeatureItem[])
  const backendGroups = new Map();  // moduleName -> FeatureItem[]
  const sharedItems = [];
  const limits = [];

  const testByLabel = new Map();
  for (const t of (testReport?.results || [])) {
    if (t.suite === 'project') testByLabel.set(String(t.feature || '').toLowerCase(), t);
  }

  const addFe = (page, section, item) => {
    if (!frontendGroups.has(page)) frontendGroups.set(page, new Map());
    const secMap = frontendGroups.get(page);
    for (const existingList of secMap.values()) {
      if (existingList.some(x => x.signature === item.signature)) return;
    }
    if (!secMap.has(section)) secMap.set(section, []);
    secMap.get(section).push(item);
  };

  const addBe = (modName, item) => {
    if (!backendGroups.has(modName)) backendGroups.set(modName, []);
    const list = backendGroups.get(modName);
    if (list.some(x => x.signature === item.signature)) return;
    list.push(item);
  };

  const actionSignature = (text, kind) => {
    const norm = String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const synonyms = [
      [/\\b(bold|strong)\\b/, 'format-bold'],
      [/\\b(italic|emphasis)\\b/, 'format-italic'],
      [/\\b(underline)\\b/, 'format-underline'],
      [/\\b(font\\s*size|text\\s*size)\\b/, 'format-font-size'],
      [/\\b(font\\s*family|choose\\s*font|font)\\b/, 'format-font'],
      [/\\b(text\\s*color|font\\s*color|color)\\b/, 'format-color'],
      [/\\b(align|alignment)\\b/, 'format-align'],
      [/\\b(bullet|ordered|list)\\b/, 'format-list'],
      [/\\b(insert\\s*link|add\\s*link|link)\\b/, 'format-link'],
      [/\\b(remove\\s*format|clear\\s*format)\\b/, 'format-clear'],
      [/\\b(search|find|query)\\b/, 'action-search'],
      [/\\b(filter)\\b/, 'action-filter'],
      [/\\b(sort)\\b/, 'action-sort'],
      [/\\b(export|download)\\b/, 'action-export'],
      [/\\b(upload|import|attach)\\b/, 'action-upload'],
      [/\\b(save|submit|create|add)\\b/, 'action-save:' + norm.slice(0, 24)],
      [/\\b(delete|remove|trash|discard)\\b/, 'action-delete:' + norm.slice(0, 24)],
      [/\\b(login|sign\\s*in)\\b/, 'auth-login'],
      [/\\b(logout|sign\\s*out)\\b/, 'auth-logout'],
      [/\\b(reset\\s*password|forgot\\s*password)\\b/, 'auth-reset-password']
    ];
    for (const [re, sig] of synonyms) if (re.test(norm)) return kind + ':' + sig;
    return kind + ':' + norm.slice(0, 48);
  };

  // 1) Inspect frontend source files (including hidden toolbars, popups, dropdowns, shortcuts)
  const routeFiles = new Map();
  for (const r of (project.routes || [])) if (r.sourceFile) routeFiles.set(r.sourceFile, r.label || r.path);

  for (const [p, f] of Object.entries(files)) {
    if (!f || f.isBinary || /(?:^|\\/)node_modules\\//.test(p)) continue;
    if (!/\\.(?:html?|jsx?|tsx?)$/i.test(p)) continue;
    const text = String(f.content || '');
    const pageName = routeFiles.get(p) || db67HumanLabel(p.split('/').pop().replace(/\\.[^.]+$/, '')) || 'Main Page';

    // Detect hidden toolbars / formatting toolbars / modal dialogs (including nested inside sections) and expand EVERY individual control inside them
    const containerBlocks = [];
    const openBlockRe = /<(div|aside|dialog|nav|menu)([^>]*(?:toolbar|format|editor-bar|rte|modal|dialog|popup|drawer|popover|dropdown|menu)[^>]*)>/gi;
    let bm;
    while ((bm = openBlockRe.exec(text)) !== null) {
      const tag = bm[1].toLowerCase();
      const attrs = bm[2] || '';
      const startInner = bm.index + bm[0].length;
      const closeIdx = text.indexOf('</' + tag + '>', startInner);
      if (closeIdx < 0 || closeIdx - startInner > 8000) continue;
      const inner = text.slice(startInner, closeIdx);
      const isToolbar = /toolbar|format|editor-bar|rte|controls/i.test(attrs);
      const isHidden = /\\bhidden\\b|display\\s*:\\s*none|aria-hidden\\s*=\\s*['"]true['"]|isOpen|showToolbar|formattingOpen/i.test(attrs + inner.slice(0, 120));
      const labelAttr = (attrs.match(/(?:aria-label|data-section|title|id)\\s*=\\s*['"]([^'"]+)['"]/i) || [])[1];
      const secTitle = labelAttr ? db67HumanLabel(labelAttr) : isToolbar ? (isHidden ? 'Hidden Formatting Toolbar' : 'Formatting Toolbar') : 'Popup / Dialog';
      containerBlocks.push({ secTitle, inner, isHidden });
    }

    const extractControlsFromChunk = (chunk, sectionName) => {
      // Buttons, links, inputs, selects, textareas
      const ctrlRe = /<(button|a|select|textarea)([^>]*)>([\\s\\S]{0,200}?)<\\/\\1>|<(input)([^>]*)>/gi;
      let cm;
      let count = 0;
      while ((cm = ctrlRe.exec(chunk)) !== null && count < 80) {
        const tag = (cm[1] || cm[4] || '').toLowerCase();
        const attrs = cm[2] || cm[5] || '';
        const bodyTxt = (cm[3] || '').replace(/<[^>]+>/g, ' ').replace(/\\{[^}]*\\}/g, ' ').replace(/\\s+/g, ' ').trim();
        const aria = (attrs.match(/(?:aria-label|title|placeholder|data-action|data-cmd|name)\\s*=\\s*['"]([^'"]+)['"]/i) || [])[1] || '';
        const raw = bodyTxt || aria;
        if (!raw || raw.length < 2) continue;
        count++;
        const hasHandler = /\\b(?:onClick|onChange|onSubmit|onclick|onchange|onsubmit|href\\s*=\\s*['"][^#]|type\\s*=\\s*['"]submit['"])/i.test(attrs);
        const status = hasHandler ? 'Present' : (tag === 'button' ? 'Visual Only' : 'Unverified');
        const sentence = tag === 'input' || tag === 'textarea' || tag === 'select'
          ? db67CleanActionSentence(raw, tag === 'select' ? 'Choose' : 'Enter')
          : db67CleanActionSentence(raw, '');
        if (!sentence) continue;
        const matchedTest = testByLabel.get(raw.toLowerCase());
        addFe(pageName, sectionName, {
          id: 'fe_' + db67HashText(pageName + sectionName + sentence),
          side: 'frontend',
          page: pageName,
          section: sectionName,
          title: sentence,
          signature: actionSignature(raw, 'fe'),
          status: matchedTest ? (matchedTest.status === 'passed' ? 'Present' : matchedTest.status === 'failed' ? 'Broken' : status) : status,
          testStatus: matchedTest ? matchedTest.status : 'not-tested',
          sourceFile: p,
          evidence: '<' + tag + '> "' + raw.slice(0, 50) + '"' + (hasHandler ? ' (has interaction handler)' : ' (no direct handler found in tag)')
        });
      }
    };

    for (const blk of containerBlocks) extractControlsFromChunk(blk.inner, blk.secTitle);
    extractControlsFromChunk(text, 'Main Controls');

    // Keyboard shortcuts
    for (const km of text.matchAll(/(?:e\\.key|event\\.key)\\s*===?\\s*['"]([A-Za-z0-9+_-]+)['"]/g)) {
      addFe(pageName, 'Keyboard Shortcuts', {
        id: 'kb_' + db67HashText(p + km[1]),
        side: 'frontend',
        page: pageName,
        section: 'Keyboard Shortcuts',
        title: 'Use keyboard shortcut "' + km[1] + '".',
        signature: 'fe:shortcut-' + km[1].toLowerCase(),
        status: 'Unverified',
        testStatus: 'not-tested',
        sourceFile: p,
        evidence: 'Key listener for "' + km[1] + '" in ' + p
      });
    }
  }

  // 2) Augment from live DOM audits where available
  for (const [rt, audit] of Object.entries(audits || {})) {
    if (!audit || audit.previewBlocked) continue;
    const pageLabel = (project.routes || []).find(r => r.path === rt)?.label || rt;
    for (const c of (audit.interactiveControls || [])) {
      const raw = c.label || c.text || c.ariaLabel || '';
      if (!raw || raw.length < 2) continue;
      const sentence = db67CleanActionSentence(raw, '');
      if (!sentence) continue;
      addFe(pageLabel, c.section || 'Rendered Controls', {
        id: 'dom_' + db67HashText(pageLabel + sentence),
        side: 'frontend',
        page: pageLabel,
        section: c.section || 'Rendered Controls',
        title: sentence,
        signature: actionSignature(raw, 'fe'),
        status: 'Present',
        testStatus: 'not-tested',
        sourceFile: (project.routes || []).find(r => r.path === rt)?.sourceFile || project.entryFile,
        evidence: 'Observed in rendered DOM on ' + pageLabel
      });
    }
  }

  // 3) Backend services, API routes, DB tables, jobs
  for (const r of srcAnalysis.apiRoutes) {
    addBe(r.module || 'API Service', {
      id: 'be_api_' + db67HashText(r.method + r.path + r.file),
      side: 'backend',
      page: 'Backend: ' + (r.module || 'API Service'),
      section: 'API Endpoints',
      title: 'Handle ' + r.method + ' request at ' + r.path + '.',
      signature: 'be:api:' + r.method + ':' + r.path.replace(/:[a-zA-Z0-9_]+/g, ':param'),
      status: 'Present',
      testStatus: 'source-only',
      sourceFile: r.file,
      line: r.line,
      evidence: r.method + ' ' + r.path + ' in ' + r.file + ':' + r.line + ' (static check; live server not executed)'
    });
  }
  for (const t of srcAnalysis.dbTables) {
    addBe('Database: ' + t.name, {
      id: 'be_db_' + db67HashText(t.name + t.file),
      side: 'backend',
      page: 'Database Schema',
      section: t.kind,
      title: 'Store records in "' + t.name + '" table' + (t.columns.length ? ' (' + t.columns.slice(0, 6).join(', ') + ')' : '') + '.',
      signature: 'be:db:' + t.name.toLowerCase(),
      status: 'Present',
      testStatus: 'source-only',
      sourceFile: t.file,
      line: t.line,
      evidence: t.kind + ' "' + t.name + '" in ' + t.file + ':' + t.line
    });
  }
  for (const j of srcAnalysis.jobs) {
    addBe('Background Jobs', {
      id: 'be_job_' + db67HashText(j.name + j.file),
      side: 'backend',
      page: 'Backend: Background Jobs',
      section: 'Scheduled Tasks',
      title: 'Run background task "' + j.name + '".',
      signature: 'be:job:' + j.name.toLowerCase(),
      status: 'Present',
      testStatus: 'source-only',
      sourceFile: j.file,
      line: j.line,
      evidence: 'Scheduled task in ' + j.file + ':' + j.line
    });
  }

  // 4) Shared features (only genuinely shared: auth rules, business rules, matched connections)
  for (const conn of srcAnalysis.connections.matched) {
    sharedItems.push({
      id: 'sh_conn_' + db67HashText(conn.frontend.endpoint + conn.backend.path),
      side: 'shared',
      page: 'Shared Connections',
      section: 'Frontend ↔ Backend',
      title: 'Connect frontend call ' + conn.frontend.endpoint + ' to ' + conn.backend.method + ' ' + conn.backend.path + '.',
      signature: 'shared:conn:' + conn.backend.path,
      status: 'Present',
      testStatus: 'source-only',
      sourceFile: conn.frontend.file + ' ↔ ' + conn.backend.file,
      evidence: 'Frontend ' + conn.frontend.file + ':' + conn.frontend.line + ' matches backend ' + conn.backend.file + ':' + conn.backend.line
    });
  }
  for (const br of srcAnalysis.businessRules) {
    const item = {
      id: 'rule_' + db67HashText(br.name + br.value + br.file),
      side: br.side,
      page: br.side === 'backend' ? 'Backend Rules' : 'Business Rules',
      section: 'Configured Values',
      title: br.label + ' is set to ' + br.value + '.',
      signature: 'rule:' + br.name.toLowerCase(),
      status: 'Present',
      testStatus: 'source-only',
      sourceFile: br.file,
      line: br.line,
      ruleValue: br.value,
      evidence: br.name + ' = ' + br.value + ' in ' + br.file + ':' + br.line
    };
    if (br.side === 'shared') sharedItems.push(item);
    else if (br.side === 'backend') addBe('Business Rules', item);
    else addFe('Application Rules', 'Configured Values', item);
  }
  if (authInfo.hasLogin) {
    sharedItems.push({
      id: 'sh_auth_login',
      side: 'shared',
      page: 'Authentication',
      section: 'Login & Access',
      title: 'Require user sign-in (' + (authInfo.methods.join(', ') || 'detected login screen') + ')' + (authInfo.hasPasswordReset ? ' with password reset.' : '.'),
      signature: 'shared:auth-login',
      status: 'Present',
      testStatus: 'source-only',
      sourceFile: authInfo.loginFiles.join(', ') || project.entryFile,
      evidence: 'Roles: ' + (authInfo.roles.join(', ') || 'none detected') + ' · Protected routes: ' + authInfo.protectedRoutes.length
    });
  }

  if (srcAnalysis.unsupportedFiles.length) limits.push(srcAnalysis.unsupportedFiles.length + ' file(s) use formats that cannot be fully parsed in the browser.');
  if (srcAnalysis.hasBackend) limits.push('Backend features are identified from source code only; live server execution is not run in the browser.');
  if (!Object.keys(audits || {}).length && srcAnalysis.hasFrontend) limits.push('Preview was not rendered yet, so dynamic DOM-only controls may not be discovered.');

  const frontend = Array.from(frontendGroups.entries()).map(([page, secMap]) => ({
    page,
    sections: Array.from(secMap.entries()).map(([section, items]) => ({ section, items }))
  }));
  const backend = Array.from(backendGroups.entries()).map(([moduleName, items]) => ({ moduleName, items }));
  const feCount = frontend.reduce((s, p) => s + p.sections.reduce((a, b) => a + b.items.length, 0), 0);
  const beCount = backend.reduce((s, m) => s + m.items.length, 0);

  return db67StoreSet(project, 'features', {
    frontend,
    backend,
    shared: sharedItems,
    limits,
    connections: srcAnalysis.connections,
    businessRules: srcAnalysis.businessRules,
    summary: { total: feCount + beCount + sharedItems.length, frontend: feCount, backend: beCount, shared: sharedItems.length },
    timestamp: Date.now()
  });
}

function db67FeaturesToText(project, feat) {
  const lines = [
    'FEATURES INVENTORY — ' + (project?.uploadedName || project?.name || 'Project'),
    'DEBOOG.67 · Generated ' + new Date().toISOString(),
    'Total: ' + feat.summary.total + ' (Frontend: ' + feat.summary.frontend + ', Backend: ' + feat.summary.backend + ', Shared: ' + feat.summary.shared + ')',
    ''
  ];
  if (feat.frontend.length) {
    lines.push('FRONTEND FEATURES');
    for (const p of feat.frontend) {
      lines.push(p.page);
      for (const sec of p.sections) {
        lines.push('  ' + sec.section);
        for (const it of sec.items) lines.push('    - ' + it.title + (it.status !== 'Present' ? ' [' + it.status + ']' : ''));
      }
    }
    lines.push('');
  }
  if (feat.backend.length) {
    lines.push('BACKEND SERVICES & MODULES');
    for (const m of feat.backend) {
      lines.push('  Backend: ' + m.moduleName);
      for (const it of m.items) lines.push('    - ' + it.title);
    }
    lines.push('');
  }
  if (feat.shared.length) {
    lines.push('SHARED FEATURES & CONNECTIONS');
    for (const it of feat.shared) lines.push('  - ' + it.title);
    lines.push('');
  }
  if (feat.limits.length) {
    lines.push('INSPECTION LIMITS');
    for (const l of feat.limits) lines.push('  - ' + l);
  }
  return lines.join('\\n');
}

/* ---------- PHASE 4: MULTI-PROJECT COMPARE (2, 3 OR MORE PROJECTS) ---------- */
function db67CompareProjects(projects, options = {}) {
  const { referenceId = null, manualMerges = {}, manualUnlinks = {} } = options;
  const analyzed = (projects || []).map(p => {
    const src = db67AnalyzeProjectSource(p);
    const feat = db67ExtractFeatures(p);
    const assets = db67AnalyzeAssets(p);
    const flat = [];
    for (const pg of feat.frontend) for (const sec of pg.sections) for (const it of sec.items) flat.push(it);
    for (const bm of feat.backend) for (const it of bm.items) flat.push(it);
    for (const sh of feat.shared) flat.push(sh);
    return { project: p, src, feat, assets, flat };
  });

  const rowsMap = new Map();
  for (const entry of analyzed) {
    for (const it of entry.flat) {
      let key = it.signature;
      if (manualUnlinks[entry.project.id + '|' + it.id]) key = key + '__unlinked_' + entry.project.id;
      else if (manualMerges[key]) key = manualMerges[key];
      if (!rowsMap.has(key)) {
        rowsMap.set(key, {
          key,
          side: it.side,
          page: it.page,
          section: it.section,
          title: it.title,
          cells: {}
        });
      }
      const row = rowsMap.get(key);
      row.cells[entry.project.id] = {
        status: it.status || 'Present',
        location: it.sourceFile + (it.line ? ':' + it.line : ''),
        ruleValue: it.ruleValue || null,
        itemId: it.id,
        title: it.title
      };
    }
  }

  const rows = [];
  for (const row of rowsMap.values()) {
    const presentIds = [];
    const ruleValues = new Set();
    for (const entry of analyzed) {
      const pid = entry.project.id;
      if (!row.cells[pid]) {
        const notApp =
          (row.side === 'frontend' && !entry.src.hasFrontend) ||
          (row.side === 'backend' && !entry.src.hasBackend && !entry.src.hasDatabase);
        row.cells[pid] = {
          status: notApp ? 'Not Applicable' : 'Missing',
          location: '',
          ruleValue: null
        };
      } else {
        presentIds.push(pid);
        if (row.cells[pid].ruleValue != null) ruleValues.add(String(row.cells[pid].ruleValue));
      }
    }
    if (ruleValues.size > 1) {
      for (const pid of presentIds) row.cells[pid].status = 'Different';
    }
    const statuses = Object.values(row.cells).map(c => c.status);
    row.isUnique = presentIds.length === 1 && analyzed.length > 1;
    row.hasMissing = statuses.includes('Missing');
    row.hasDifferent = statuses.includes('Different');
    row.hasIncomplete = statuses.includes('Incomplete') || statuses.includes('Visual Only');
    row.hasBroken = statuses.includes('Broken');
    row.hasUnverified = statuses.includes('Unverified');
    row.missingFromRef = !!(referenceId && row.cells[referenceId] && row.cells[referenceId].status !== 'Missing' && row.cells[referenceId].status !== 'Not Applicable' && statuses.includes('Missing'));
    rows.push(row);
  }

  // Dependency & asset differences
  const depNames = new Set();
  for (const a of analyzed) for (const d of a.src.dependencies) depNames.add(d.name);
  const depDiffs = Array.from(depNames).sort().map(name => ({
    name,
    versions: Object.fromEntries(analyzed.map(a => [a.project.id, a.src.dependencies.find(d => d.name === name)?.version || '—']))
  })).filter(row => new Set(Object.values(row.versions)).size > 1);

  const ruleDiffs = rows.filter(r => r.hasDifferent);
  const missingVsRef = referenceId ? rows.filter(r => r.missingFromRef) : [];

  return {
    projects: analyzed.map(a => ({ id: a.project.id, name: a.project.uploadedName || a.project.name, type: a.src.projectTypeLabel, hasFrontend: a.src.hasFrontend, hasBackend: a.src.hasBackend, assetCount: a.assets.summary.total })),
    referenceId,
    rows,
    depDiffs,
    ruleDiffs,
    missingVsRef,
    connectionsByProject: analyzed.map(a => ({ id: a.project.id, name: a.project.uploadedName || a.project.name, connections: a.src.connections })),
    timestamp: Date.now()
  };
}

function db67CompareToText(cmp, filterLabel = 'All', filteredRows = null) {
  const rows = filteredRows || cmp.rows;
  const lines = [
    'PROJECT COMPARISON REPORT — DEBOOG.67',
    'Generated: ' + new Date().toISOString() + ' · Filter: ' + filterLabel,
    'Projects compared: ' + cmp.projects.map(p => p.name + ' (' + p.type + ')').join(' | '),
    cmp.referenceId ? 'Reference project: ' + (cmp.projects.find(p => p.id === cmp.referenceId)?.name || cmp.referenceId) : 'Reference project: None',
    '',
    'FEATURE COMPARISON (' + rows.length + ' rows)'
  ];
  for (const r of rows) {
    const statusStr = cmp.projects.map(p => p.name + ': ' + (r.cells[p.id]?.status || 'Missing')).join(' | ');
    lines.push('- [' + r.side.toUpperCase() + '] ' + r.page + ' / ' + r.section + ': ' + r.title + ' => ' + statusStr);
  }
  if (cmp.missingVsRef.length) {
    lines.push('', 'MISSING COMPARED WITH REFERENCE (' + cmp.missingVsRef.length + ')');
    for (const r of cmp.missingVsRef) lines.push('- ' + r.page + ' / ' + r.title);
  }
  if (cmp.ruleDiffs.length) {
    lines.push('', 'BUSINESS RULE DIFFERENCES (' + cmp.ruleDiffs.length + ')');
    for (const r of cmp.ruleDiffs) lines.push('- ' + r.title + ' => ' + cmp.projects.map(p => p.name + '=' + (r.cells[p.id]?.ruleValue || '—')).join(', '));
  }
  if (cmp.depDiffs.length) {
    lines.push('', 'DEPENDENCY DIFFERENCES (' + cmp.depDiffs.length + ')');
    for (const d of cmp.depDiffs) lines.push('- ' + d.name + ': ' + cmp.projects.map(p => p.name + '=' + d.versions[p.id]).join(', '));
  }
  return lines.join('\\n');
}

/* ---------- PHASE 10: SHARED PROVEN FIX VERIFIER ---------- */
function db67VerifyFixCandidate(project, finding, activeRoute) {
  if (!project || !finding || !finding.repair || !finding.repair.safeAuto) {
    return { proven: false, reason: 'No automatic safe repair is defined for this issue.' };
  }
  const cacheMap = db67StoreGet(project, 'fixProofs') || db67StoreSet(project, 'fixProofs', new Map());
  const key = finding.id + '|' + (finding.repair.actionId || '') + '|' + (finding.repair.payload?.filePath || '');
  if (cacheMap.has(key)) return cacheMap.get(key);

  const repair = finding.repair;
  const payload = repair.payload || {};
  const filePath = payload.filePath;
  if (!filePath || !project.files?.[filePath] || project.files[filePath].isBinary) {
    const res = { proven: false, reason: 'Target source file is missing or binary.' };
    cacheMap.set(key, res);
    return res;
  }
  try {
    const clonedFiles = {};
    for (const [k, v] of Object.entries(project.files)) clonedFiles[k] = { ...v };
    const draftProject = { ...project, files: clonedFiles };
    const applied = typeof JM === 'function' ? JM(draftProject, repair) : null;
    if (!applied || !applied.nextFiles || !applied.nextFiles[filePath]) {
      const res = { proven: false, reason: 'Proposed source change could not be generated cleanly.' };
      cacheMap.set(key, res);
      return res;
    }
    const beforeTxt = project.files[filePath].content;
    const afterTxt = applied.nextFiles[filePath].content;
    if (beforeTxt === afterTxt) {
      const res = { proven: false, reason: 'Proposed change makes no edit to the source file.' };
      cacheMap.set(key, res);
      return res;
    }
    // Validate JS/TS syntax if code file
    if (/\\.[cm]?[jt]sx?$/i.test(filePath) && typeof hj === 'function') {
      const ast = hj(afterTxt, filePath);
      if (!ast || ast.errors?.length) {
        const res = { proven: false, reason: 'Dry-run syntax check failed on isolated copy.' };
        cacheMap.set(key, res);
        return res;
      }
    }
    // Check that the specific root cause is actually addressed in the dry-run file
    if (repair.actionId === 'add-html-title' && !/<title>[^<]+<\\/title>/i.test(afterTxt)) {
      const res = { proven: false, reason: 'Dry-run did not produce a valid page title.' };
      cacheMap.set(key, res);
      return res;
    }
    if (repair.actionId === 'add-html-viewport' && !/name=["']viewport["']/i.test(afterTxt)) {
      const res = { proven: false, reason: 'Dry-run did not produce a viewport meta tag.' };
      cacheMap.set(key, res);
      return res;
    }
    // Dry-run compile check on isolated copy when project is previewable
    if (typeof sM === 'function' && !['backend', 'database', 'config', 'image', 'unsupported'].includes(project.kind)) {
      const checkBuild = sM({ ...project, files: applied.nextFiles }, activeRoute || project.entryFile || '/', 'dryfix_' + Date.now(), false, { isolatedTestMode: true });
      if (!checkBuild?.ok && !checkBuild?.partialOk) {
        const res = { proven: false, reason: 'Isolated dry-run build failed after applying fix.' };
        cacheMap.set(key, res);
        return res;
      }
    }
    const res = {
      proven: true,
      filePath,
      summary: applied.summary || repair.description || 'Verified isolated source fix',
      beforeLen: beforeTxt.length,
      afterLen: afterTxt.length
    };
    cacheMap.set(key, res);
    return res;
  } catch (err) {
    const res = { proven: false, reason: String(err?.message || 'Dry-run verification threw an error.') };
    cacheMap.set(key, res);
    return res;
  }
}

/* ---------- PHASE 7: AUTOMATIC MOCK DATA INDEPENDENCE ENGINE (Replaces db64RunMockDataTest) ---------- */
async function db64RunMockDataTest(project, options = {}) {
  const { signal, activeRoute = project?.entryFile || '/', onProgress } = options;
  const cached = !options.force && db67StoreGet(project, 'mockData');
  if (cached) return cached;

  const detection = db64DetectMockData(project);
  const srcAnalysis = db67AnalyzeProjectSource(project);
  const discoveredRoutes = (project?.routes || []).filter(r => !r.requiresExternalAuth);
  const blockedRoutes = (project?.routes || []).filter(r => r.requiresExternalAuth);

  if (!project || project.kind === 'image' || ['backend', 'database', 'config', 'assets', 'unsupported'].includes(project.kind)) {
    const out = {
      status: 'Not Applicable',
      tone: 'none',
      detection,
      pageResults: [],
      issues: [],
      routesTested: 0,
      routesTotal: discoveredRoutes.length,
      canMakeIndependent: false,
      repairGuidance: 'Mock data UI independence applies to browser UI pages. Static source mock sources found: ' + detection.sources.length + '.',
      answer: project?.kind === 'backend' || project?.kind === 'database'
        ? 'Backend/database projects do not render browser UI pages. ' + (detection.sources.length ? detection.sources.length + ' seed or sample data source(s) were detected in source files.' : 'No mock or seed data sources were found.')
        : 'Mock data UI independence is not applicable to this project type.',
      recommendation: 'Inspect seed/fixture files in Source Analysis to ensure production queries do not rely on sample data.',
      timestamp: Date.now()
    };
    return db67StoreSet(project, 'mockData', out);
  }

  if (!detection.sources.length) {
    const out = {
      status: 'No mock data detected',
      tone: 'none',
      detection,
      pageResults: discoveredRoutes.map(rt => ({
        page: rt.label || rt.path,
        path: rt.path,
        verdict: 'Not Applicable',
        detail: 'No hardcoded mock arrays or sample fixture files were found for this page.',
        canFix: false
      })),
      issues: [],
      routesTested: 0,
      routesTotal: discoveredRoutes.length,
      canMakeIndependent: false,
      repairGuidance: 'No mock data sources were detected in the uploaded code. If data loads from a live backend, test with an empty API response.',
      answer: 'No identifiable mock data sources, fixtures, or hardcoded sample arrays were found in the uploaded code.',
      recommendation: 'If this app loads data from a live API, verify empty-state behavior with an empty API response.',
      timestamp: Date.now()
    };
    return db67StoreSet(project, 'mockData', out);
  }

  const issues = [];
  const pageResults = [];
  const emptyFiles = db64BuildEmptyMockFiles(project.files, detection.sources);
  const emptyProject = { ...project, files: emptyFiles };
  const routesToTest = discoveredRoutes; // Phase 7 & 8: no permanent 8-page cap
  const totalRoutes = (project.routes || []).length;
  let routesTested = 0, dependentCount = 0, partialCount = 0, unverifiedRoutes = 0;
  const viewport = typeof dbAuditViewport === 'function' ? dbAuditViewport() : { width: 1280, height: 800 };
  const relevantErrors = (run, build) => (run?.logs || []).filter(l => l.level === 'error' && !/favicon|chrome-extension|^Failed to load (?:img|source|video|audio|embed) asset:/i.test(String(l.message || '')) && !dbPreviewCompatibilityLog(build, l.message));

  const reportIssue = (rt, kind, severity, observed, recommendation, diag) => {
    const src = detection.sources.find(s => s.file === rt.sourceFile || s.dependents.includes(rt.sourceFile)) || detection.sources[0];
    issues.push({ failureType: kind, severity, page: rt.label || rt.path, component: rt.sourceFile || project.entryFile, file: diag?.file || src.file, line: diag?.line || src.line, dependency: src.name + ' (' + src.file + ')', observed, recommendation });
  };

  for (let i = 0; i < routesToTest.length; i++) {
    if (signal?.cancelled) return null;
    const rt = routesToTest[i];
    onProgress?.('Testing mock data independence on ' + (rt.label || rt.path) + ' (' + (i + 1) + '/' + routesToTest.length + ')…');
    const baseTok = 'mdbase_' + Date.now() + '_' + i;
    const baseBuild = sM(project, rt.path, baseTok, false, { isolatedTestMode: true });
    const baseRun = baseBuild.html && (baseBuild.ok || baseBuild.partialOk) ? await QM(baseBuild.html, rt.path, baseTok, false, false, null, signal, viewport, true, {}) : null;
    if (signal?.cancelled) return null;
    const base = baseRun?.domAudit;
    if (!baseRun?.complete || !base || base.previewBlocked || !baseBuild.ok || relevantErrors(baseRun, baseBuild).length || (!base.pageTextLength && !base.mockShell?.controls)) {
      unverifiedRoutes++;
      pageResults.push({ page: rt.label || rt.path, path: rt.path, verdict: 'Not Verified', detail: 'Original page did not finish rendering cleanly in isolation.', canFix: false });
      reportIssue(rt, 'unverified', 'info', 'Original page did not render reliably in isolation; mock-data independence could not be tested.', 'Resolve the original preview error first.');
      continue;
    }

    const tok = 'mdempty_' + Date.now() + '_' + i;
    const build = sM(emptyProject, rt.path, tok, false, { isolatedTestMode: true });
    if (!build.ok || !build.html) {
      routesTested++; dependentCount++;
      const errMsg = build.diagnostics.find(d => d.severity === 'error')?.title || 'Build failed';
      pageResults.push({ page: rt.label || rt.path, path: rt.path, verdict: 'Dependent', detail: 'Emptying sample records broke the build (' + errMsg + ').', canFix: false, howToFix: 'Keep exported mock array types intact and guard empty lists in the UI.' });
      reportIssue(rt, 'empty-data', 'error', 'Empty-data copy failed to build: ' + errMsg, 'Guard empty arrays and keep exported types valid.', build.diagnostics.find(d => d.severity === 'error'));
      continue;
    }

    const run = await QM(build.html, rt.path, tok, false, false, null, signal, viewport, true, {});
    if (signal?.cancelled) return null;
    const dom = run?.domAudit, errors = relevantErrors(run, build);
    if (!run?.complete || !dom) {
      unverifiedRoutes++;
      pageResults.push({ page: rt.label || rt.path, path: rt.path, verdict: 'Not Verified', detail: 'Empty-data preview did not return a full DOM scan.', canFix: false });
      continue;
    }

    routesTested++;
    const baseShell = base.mockShell || {}, emptyShell = dom.mockShell || {};
    const hasEmptyStateNotice = /(?:no\\s+(?:items|records|results|data|entries|rows|leads|messages)|nothing\\s+found|empty|get\\s+started)/i.test(String(dom.textSample || ''));
    const blank = dom.pageTextLength < 12 && dom.domNodeCount < 8 && !emptyShell.controls && !emptyShell.landmarks;
    const lostLandmarks = baseShell.landmarks > 0 && emptyShell.landmarks === 0;
    const lostAllControls = baseShell.controls > 0 && emptyShell.controls === 0 && !hasEmptyStateNotice;

    if (dom.previewBlocked || blank || errors.length) {
      dependentCount++;
      const failDesc = dom.previewBlocked ? 'Page crashed into an error screen when records were emptied.'
        : errors.length ? 'New runtime error with empty records: ' + String(errors[0].message || '').slice(0, 160)
        : 'Removing sample records caused a blank page with headers and panels hidden.';
      pageResults.push({
        page: rt.label || rt.path, path: rt.path, verdict: 'Dependent',
        detail: failDesc,
        canFix: false,
        howToFix: 'Render page headers, navigation, filters, and an empty-state message outside the data-rows check, and guard array[0] lookups.'
      });
      reportIssue(rt, 'empty-data', 'error', failDesc, 'Keep layout headers, navigation, and controls outside data-length checks and guard first-item access.');
    } else if (lostLandmarks || lostAllControls) {
      partialCount++;
      const sectionHint = lostLandmarks ? 'main layout sections/headers' : 'page controls/toolbar';
      const detail = 'Removing sample records hides ' + sectionHint + ' (landmarks ' + baseShell.landmarks + ' -> ' + emptyShell.landmarks + ', controls ' + baseShell.controls + ' -> ' + emptyShell.controls + ').';
      pageResults.push({
        page: rt.label || rt.path, path: rt.path, verdict: 'Partly Dependent',
        detail,
        canFix: false,
        howToFix: 'Move ' + sectionHint + ' outside the list-length condition and show a clean empty state.'
      });
      reportIssue(rt, 'empty-data', 'warning', detail, 'Keep structural panels, table headers, and search/filter controls visible when records are empty.');
    } else {
      pageResults.push({
        page: rt.label || rt.path, path: rt.path, verdict: 'Independent',
        detail: hasEmptyStateNotice ? 'Main layout, controls, and a valid empty state remain visible with no sample records.' : 'Main layout and structural controls remain intact when sample records are emptied.',
        canFix: false
      });
    }
  }

  for (const br of blockedRoutes) {
    pageResults.push({ page: br.label || br.path, path: br.path, verdict: 'Not Verified', detail: br.authReason || 'Protected page requires sign-in.', canFix: false });
  }

  const missingPlan = db64BuildMissingMockModuleFiles(project.files, detection.sources);
  if (missingPlan && !signal?.cancelled) {
    onProgress?.('Checking removed mock-module resilience…');
    const baseline = sM(project, activeRoute, 'mdmissbase_' + Date.now(), false, { isolatedTestMode: true });
    const missingBuild = sM({ ...project, files: missingPlan.files }, activeRoute, 'mdmiss_' + Date.now(), false, { isolatedTestMode: true });
    if (baseline.ok && !missingBuild.ok) {
      const err = missingBuild.diagnostics.find(d => d.severity === 'error');
      reportIssue({ label: 'Build / Module Graph', sourceFile: project.entryFile }, 'missing-file', 'warning', 'Removing dedicated mock files breaks the build: ' + (err?.title || 'Build failed') + ' (' + missingPlan.removedFiles.join(', ') + ').', 'Load data through an empty-capable provider or hook instead of importing sample files directly into UI shells.', err);
    }
  }
  if (signal?.cancelled) return null;

  let status = 'Independent', tone = 'independent';
  if (!routesTested) { status = 'Not Verified'; tone = 'none'; }
  else if (dependentCount === routesTested) { status = 'Dependent'; tone = 'dependent'; }
  else if (dependentCount > 0 || partialCount > 0) { status = 'Partly Dependent'; tone = 'partial'; }
  else if (routesTested < totalRoutes || unverifiedRoutes > 0) { status = 'Partly Verified'; tone = 'none'; }

  const canMakeIndependent = dependentCount > 0 || partialCount > 0;
  const repairGuidance = canMakeIndependent
    ? 'Yes — a developer can make these pages independent by separating the page shell, table headers, and filters from sample arrays, guarding optional fields (?.), and rendering an explicit empty state. Automatic repair is not offered because changing data flow requires a developer decision.'
    : 'Tested pages stayed intact without sample records. Keep real data providers separate from UI structure.';

  const out = {
    status,
    tone,
    detection,
    pageResults,
    issues,
    routesTested,
    routesTotal: totalRoutes,
    canMakeIndependent,
    repairGuidance,
    answer: tone === 'independent'
      ? 'All ' + routesTested + ' tested page(s) kept their main layout and controls when sample records were emptied.'
      : dependentCount + partialCount > 0
      ? dependentCount + ' dependent page(s) and ' + partialCount + ' partly dependent page(s) found out of ' + routesTested + ' tested.'
      : 'Tested ' + routesTested + ' of ' + totalRoutes + ' page(s); remaining pages could not be verified.',
    recommendation: repairGuidance,
    timestamp: Date.now()
  };
  return db67StoreSet(project, 'mockData', out);
}

/* ---------- PHASE 2 / 3 / 4 / 5 / 6 UI COMPONENTS ---------- */
function db67SourceAnalysisStage({ project, onOpenCodeFile, onOpenDrawer }) {
  const h = C.createElement;
  const info = C.useMemo(() => db67AnalyzeProjectSource(project), [project?.id, project?.editRevision]);
  const assets = C.useMemo(() => db67AnalyzeAssets(project), [project?.id, project?.editRevision]);
  return h('div', { className: 'db67-stage' },
    h('div', { className: 'db67-stage-inner' },
      h('div', { className: 'db67-card' },
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' } },
          h('div', null,
            h('h3', { style: { fontSize: 16 } }, (project?.uploadedName || project?.name || 'Project') + ' — Source Analysis'),
            h('p', { style: { color: '#475569', marginTop: 3 } }, info.typeExplanation)
          ),
          h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
            h('span', { className: 'db67-status-tag db67-st-muted' }, info.projectTypeLabel),
            h('button', { type: 'button', className: 'db67-btn', onClick: () => onOpenDrawer?.('features') }, 'Features'),
            h('button', { type: 'button', className: 'db67-btn', onClick: () => onOpenDrawer?.('assets') }, 'Assets (' + assets.summary.total + ')')
          )
        ),
        h('div', { className: 'db67-details-grid' },
          h('div', { className: 'db67-kv' }, h('span', null, 'Files'), h('strong', null, Object.keys(project?.files || {}).length)),
          h('div', { className: 'db67-kv' }, h('span', null, 'Backend Modules'), h('strong', null, info.modules.filter(m => m.side === 'backend').length)),
          h('div', { className: 'db67-kv' }, h('span', null, 'API Routes'), h('strong', null, info.apiRoutes.length)),
          h('div', { className: 'db67-kv' }, h('span', null, 'DB Tables / Models'), h('strong', null, info.dbTables.length)),
          h('div', { className: 'db67-kv' }, h('span', null, 'Business Rules'), h('strong', null, info.businessRules.length)),
          h('div', { className: 'db67-kv' }, h('span', null, 'Dependencies'), h('strong', null, info.dependencies.length))
        ),
        h('p', { style: { fontSize: 12.5, color: '#64748B' } }, 'Static source checks only. Uploaded backend code is never executed on the host browser.')
      ),
      info.apiRoutes.length > 0 && h('div', { className: 'db67-card' },
        h('h3', null, 'API Routes (' + info.apiRoutes.length + ')'),
        h('table', { className: 'db67-table' },
          h('thead', null, h('tr', null, h('th', null, 'Method'), h('th', null, 'Endpoint'), h('th', null, 'Module'), h('th', null, 'File'))),
          h('tbody', null, info.apiRoutes.slice(0, 60).map((r, i) =>
            h('tr', { key: i },
              h('td', { className: 'font-mono font-semibold' }, r.method),
              h('td', { className: 'font-mono' }, r.path),
              h('td', null, r.module),
              h('td', null, h('button', { type: 'button', className: 'db95-readmore', onClick: () => onOpenCodeFile?.(r.file) }, r.file + ':' + r.line))
            )
          ))
        )
      ),
      info.dbTables.length > 0 && h('div', { className: 'db67-card' },
        h('h3', null, 'Database Tables & Models (' + info.dbTables.length + ')'),
        h('table', { className: 'db67-table' },
          h('thead', null, h('tr', null, h('th', null, 'Name'), h('th', null, 'Type'), h('th', null, 'Columns'), h('th', null, 'File'))),
          h('tbody', null, info.dbTables.map((t, i) =>
            h('tr', { key: i },
              h('td', { className: 'font-semibold' }, t.name),
              h('td', null, t.kind),
              h('td', { className: 'font-mono' }, t.columns.length ? t.columns.join(', ') : '—'),
              h('td', null, h('button', { type: 'button', className: 'db95-readmore', onClick: () => onOpenCodeFile?.(t.file) }, t.file + ':' + t.line))
            )
          ))
        )
      ),
      (info.authRules.length > 0 || info.businessRules.length > 0) && h('div', { className: 'db67-card' },
        h('h3', null, 'Permissions, Auth & Business Rules'),
        info.authRules.map((a, i) => h('div', { key: 'a' + i, style: { display: 'flex', justifyContent: 'space-between', gap: 8 } }, h('span', null, a.description), h('span', { style: { color: '#64748B' } }, a.file + ':' + a.line))),
        info.businessRules.slice(0, 30).map((b, i) => h('div', { key: 'b' + i, style: { display: 'flex', justifyContent: 'space-between', gap: 8 } }, h('span', null, b.label + ': ', h('strong', { className: 'font-mono' }, b.value)), h('span', { style: { color: '#64748B' } }, b.file + ':' + b.line)))
      ),
      info.unsupportedFiles.length > 0 && h('div', { className: 'db67-card' },
        h('h3', null, 'Unsupported or Partial Formats (' + info.unsupportedFiles.length + ')'),
        info.unsupportedFiles.slice(0, 20).map((u, i) => h('div', { key: i, style: { display: 'flex', justifyContent: 'space-between', gap: 8 } }, h('span', { className: 'font-mono' }, u.path), h('span', { style: { color: '#64748B' } }, u.reason)))
      )
    )
  );
}

function db67FeaturesPanel({ project, audits, testReport, onOpenCodeFile }) {
  const h = C.createElement;
  const [tab, setTab] = C.useState('all');
  const [copied, setCopied] = C.useState(false);
  const feat = C.useMemo(() => db67ExtractFeatures(project, audits, testReport), [project?.id, project?.editRevision, audits, testReport]);

  const copyTxt = () => {
    const txt = db67FeaturesToText(project, feat);
    navigator.clipboard?.writeText(txt).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => {});
  };
  const downloadTxt = () => {
    const txt = db67FeaturesToText(project, feat);
    OM(new Blob([txt], { type: 'text/plain;charset=utf-8' }), DM(project?.name || 'project') + '-features.txt');
  };

  const renderItem = (it) => h('details', { key: it.id, style: { borderBottom: '1px solid #F1F5F9', padding: '6px 0' } },
    h('summary', { style: { cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, listStyle: 'none' } },
      h('span', { style: { color: '#0F172A' } }, it.title),
      it.status && it.status !== 'Present' && h('span', { className: 'db67-status-tag ' + (it.status === 'Broken' ? 'db67-st-err' : it.status === 'Visual Only' ? 'db67-st-warn' : 'db67-st-muted') }, it.status)
    ),
    h('div', { style: { marginTop: 6, padding: '6px 8px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 6, fontSize: 12.5, color: '#475569', display: 'grid', gap: 3 } },
      h('div', null, 'Source: ', h('button', { type: 'button', className: 'db95-readmore', onClick: () => onOpenCodeFile?.(it.sourceFile?.split(' ↔ ')[0]) }, it.sourceFile + (it.line ? ':' + it.line : ''))),
      h('div', null, 'Test status: ', it.testStatus || 'not-tested'),
      it.evidence && h('div', { className: 'font-mono' }, it.evidence)
    )
  );

  return h('div', { className: 'db67-drawer-panel' },
    h('div', { className: 'db67-drawer-head' },
      h('div', null, h('h2', null, 'Features'), h('div', { style: { color: '#64748B', fontSize: 12.5 } }, feat.summary.total + ' found · Frontend ' + feat.summary.frontend + ' · Backend ' + feat.summary.backend + ' · Shared ' + feat.summary.shared)),
      h('div', { style: { display: 'flex', gap: 6 } },
        h('button', { type: 'button', className: 'db67-btn', onClick: copyTxt }, h(copied ? id : hd, { size: 14 }), copied ? 'Copied' : 'Copy'),
        h('button', { type: 'button', className: 'db67-btn', onClick: downloadTxt }, h(_d, { size: 14 }), 'Download')
      )
    ),
    h('div', { className: 'db95-filter-bar' },
      h('div', { className: 'db95-filter-group' },
        [['all', 'All (' + feat.summary.total + ')'], ['frontend', 'Frontend (' + feat.summary.frontend + ')'], ['backend', 'Backend (' + feat.summary.backend + ')'], ['shared', 'Shared (' + feat.summary.shared + ')']].map(([k, lbl]) =>
          h('button', { key: k, type: 'button', className: 'db95-page-btn' + (tab === k ? ' is-active' : ''), onClick: () => setTab(k) }, lbl)
        )
      )
    ),
    h('div', { className: 'db67-drawer-body' },
      (tab === 'all' || tab === 'frontend') && feat.frontend.map(pg =>
        h('div', { key: pg.page, className: 'db67-sec' },
          h('div', { className: 'db67-sec-h' }, h('span', null, pg.page), h('span', { style: { color: '#64748B', fontWeight: 500 } }, 'Frontend')),
          h('div', { className: 'db67-sec-b' },
            pg.sections.map(sec =>
              h('div', { key: sec.section },
                h('div', { style: { fontWeight: 600, color: '#334155', marginBottom: 4 } }, sec.section),
                sec.items.map(renderItem)
              )
            )
          )
        )
      ),
      (tab === 'all' || tab === 'backend') && feat.backend.map(bm =>
        h('div', { key: bm.moduleName, className: 'db67-sec' },
          h('div', { className: 'db67-sec-h' }, h('span', null, 'Backend: ' + bm.moduleName), h('span', { style: { color: '#64748B', fontWeight: 500 } }, bm.items.length)),
          h('div', { className: 'db67-sec-b' }, bm.items.map(renderItem))
        )
      ),
      (tab === 'all' || tab === 'shared') && feat.shared.length > 0 && h('div', { className: 'db67-sec' },
        h('div', { className: 'db67-sec-h' }, h('span', null, 'Shared & Connections'), h('span', { style: { color: '#64748B', fontWeight: 500 } }, feat.shared.length)),
        h('div', { className: 'db67-sec-b' }, feat.shared.map(renderItem))
      ),
      feat.summary.total === 0 && h('div', { className: 'db67-details-box' }, 'No interactive features or backend endpoints were found in the uploaded files.'),
      feat.limits.length > 0 && h('div', { className: 'db67-details-box' },
        h('strong', null, 'Limits & notes'),
        feat.limits.map((l, i) => h('div', { key: i, style: { marginTop: 4 } }, '• ' + l))
      )
    )
  );
}

function db67AssetsPanel({ project, audits, build, onOpenCodeFile }) {
  const h = C.createElement;
  const [filter, setFilter] = C.useState('all');
  const data = C.useMemo(() => db67AnalyzeAssets(project, audits, build), [project?.id, project?.editRevision, audits, build]);
  const rows = [
    ...data.missing.map(m => ({ path: m.path, kind: 'Missing Reference', status: 'Failed', reason: m.reason, ref: m.referencedBy.join(', ') })),
    ...data.external.map((e, i) => ({ path: e.url, kind: 'External URL', status: 'Blocked', reason: e.reason, ref: e.from, key: 'ext_' + i })),
    ...data.items.map(it => ({ path: it.path, kind: it.kind + (it.vendor ? ' (Vendor)' : ''), status: it.status, reason: it.reason, ref: it.referencedBy.join(', ') }))
  ].filter(r => filter === 'all' || r.status.toLowerCase() === filter);

  const badgeCls = s => s === 'Passed' ? 'db67-st-ok' : s === 'Failed' ? 'db67-st-err' : s === 'Blocked' ? 'db67-st-warn' : 'db67-st-muted';

  return h('div', { className: 'db67-drawer-panel' },
    h('div', { className: 'db67-drawer-head' },
      h('div', null, h('h2', null, 'Assets & Dependencies'), h('div', { style: { color: '#64748B', fontSize: 12.5 } }, data.summary.passed + ' passed · ' + data.summary.failed + ' failed · ' + data.summary.blocked + ' external · ' + data.summary.notTested + ' not tested')),
      data.vendorCount > 0 && h('span', { className: 'db67-status-tag db67-st-muted' }, data.vendorCount + ' vendor')
    ),
    h('div', { className: 'db95-filter-bar' },
      h('div', { className: 'db95-filter-group' },
        [['all', 'All (' + rows.length + ')'], ['failed', 'Failed (' + data.summary.failed + ')'], ['blocked', 'External (' + data.summary.blocked + ')'], ['passed', 'Passed (' + data.summary.passed + ')'], ['not tested', 'Not Tested (' + data.summary.notTested + ')']].map(([k, lbl]) =>
          h('button', { key: k, type: 'button', className: 'db95-page-btn' + (filter === k ? ' is-active' : ''), onClick: () => setFilter(k) }, lbl)
        )
      )
    ),
    h('div', { className: 'db67-drawer-body' },
      data.duplicates.length > 0 && h('div', { className: 'db67-sec' },
        h('div', { className: 'db67-sec-h' }, h('span', null, 'Duplicate Content (' + data.duplicates.length + ')')),
        h('div', { className: 'db67-sec-b' }, data.duplicates.map(d => h('div', { key: d.hash, className: 'font-mono', style: { fontSize: 12.5 } }, d.files.join(' = '))))
      ),
      h('div', { className: 'db67-sec' },
        h('div', { className: 'db67-sec-h' }, h('span', null, 'Asset Inventory (' + rows.length + ')')),
        h('div', { className: 'db67-sec-b' },
          rows.length === 0 ? h('div', { style: { color: '#64748B' } }, 'No assets match this filter.') :
          rows.slice(0, 120).map((r, i) =>
            h('div', { key: r.key || r.path + i, style: { borderBottom: '1px solid #F1F5F9', paddingBottom: 7, display: 'grid', gap: 3 } },
              h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 } },
                h('span', { className: 'font-mono', style: { fontWeight: 600, wordBreak: 'break-all' } }, r.path),
                h('span', { className: 'db67-status-tag ' + badgeCls(r.status) }, r.status)
              ),
              h('div', { style: { color: '#475569', fontSize: 12.5 } }, r.kind + ' · ' + r.reason),
              r.ref && h('div', { style: { color: '#64748B', fontSize: 12 } }, 'Referenced in: ' + r.ref)
            )
          )
        )
      ),
      data.unusedCandidates.length > 0 && h('details', { className: 'db67-details-box' },
        h('summary', null, 'Possibly unused files (' + data.unusedCandidates.length + ') — review before deleting'),
        h('div', { style: { marginTop: 8, display: 'grid', gap: 6 } },
          data.unusedCandidates.slice(0, 40).map(u => h('div', { key: u.path }, h('strong', { className: 'font-mono' }, u.path), ' — ', u.note))
        )
      )
    )
  );
}

function db67LoginPanel({ project, demoMode, onSetDemoMode, onEditLogin, onExportDemo, onOpenSourceAnalysis }) {
  const h = C.createElement;
  const auth = C.useMemo(() => db67DetectAuth(project), [project?.id, project?.editRevision]);
  return h('div', { className: 'db67-drawer-panel' },
    h('div', { className: 'db67-drawer-head' },
      h('div', null, h('h2', null, 'Login & Design Preview'), h('div', { style: { color: '#64748B', fontSize: 12.5 } }, demoMode ? 'Isolated Local Demo active (network blocked)' : 'Original mode active (real login preserved)'))
    ),
    h('div', { className: 'db67-drawer-body' },
      h('div', { className: 'db67-sec' },
        h('div', { className: 'db67-sec-h' }, h('span', null, 'Preview Mode'), h('span', { className: 'db67-status-tag ' + (demoMode ? 'db67-st-warn' : 'db67-st-ok') }, demoMode ? 'Local Demo' : 'Original')),
        h('div', { className: 'db67-sec-b' },
          h('p', { style: { color: '#334155', lineHeight: 1.45 } }, auth.note),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 } },
            h('button', { type: 'button', className: 'db67-btn' + (!demoMode ? ' db67-btn-primary' : ''), onClick: () => onSetDemoMode(false) }, 'Original'),
            auth.canLocalDemo && h('button', { type: 'button', className: 'db67-btn' + (demoMode ? ' db67-btn-primary' : ''), onClick: () => onSetDemoMode(true) }, 'Hide Login'),
            demoMode && h('button', { type: 'button', className: 'db67-btn', onClick: () => onSetDemoMode(false) }, 'Restore Login'),
            auth.hasLogin && h('button', { type: 'button', className: 'db67-btn', onClick: onEditLogin }, 'Edit Login'),
            auth.canLocalDemo && h('button', { type: 'button', className: 'db67-btn', onClick: onExportDemo }, 'Export Demo')
          ),
          !auth.canLocalDemo && auth.hasLogin && h('div', { className: 'db67-details-box' },
            'This project cannot safely render a local demo without its backend. ',
            h('button', { type: 'button', className: 'db95-readmore', onClick: onOpenSourceAnalysis }, 'Open Source Analysis')
          )
        )
      ),
      h('div', { className: 'db67-sec' },
        h('div', { className: 'db67-sec-h' }, h('span', null, 'Detected Authentication Details')),
        h('div', { className: 'db67-sec-b' },
          h('div', { className: 'db67-kv' }, h('span', null, 'Login methods'), h('strong', null, auth.methods.join(', ') || 'None detected')),
          h('div', { className: 'db67-kv' }, h('span', null, 'Password reset'), h('strong', null, auth.hasPasswordReset ? 'Found' : 'Not found')),
          h('div', { className: 'db67-kv' }, h('span', null, 'Roles detected'), h('strong', null, auth.roles.join(', ') || 'None detected')),
          h('div', { className: 'db67-kv' }, h('span', null, 'Protected routes'), h('strong', null, auth.protectedRoutes.length)),
          auth.loginFiles.length > 0 && h('div', { style: { fontSize: 12.5, color: '#475569' } }, 'Auth files: ' + auth.loginFiles.join(', '))
        )
      ),
      h('div', { className: 'db67-details-box' }, 'Safety note: Hide Login and Export Demo only open available local UI states with network calls blocked. Normal Original and Edited exports always keep your real authentication unchanged.')
    )
  );
}

function db67CompareModal({ open, onClose, activeProject, savedProjects = [], onLoadProjectById }) {
  const h = C.createElement;
  const [selectedIds, setSelectedIds] = C.useState([]);
  const [loadedMap, setLoadedMap] = C.useState({});
  const [refId, setRefId] = C.useState('');
  const [filter, setFilter] = C.useState('all');
  const [manualUnlinks, setManualUnlinks] = C.useState({});
  const [copied, setCopied] = C.useState(false);

  C.useEffect(() => {
    if (!open) return;
    const init = {};
    if (activeProject) init[activeProject.id] = activeProject;
    setLoadedMap(prev => ({ ...prev, ...init }));
    setSelectedIds(prev => {
      if (prev.length >= 2) return prev;
      const ids = [];
      if (activeProject) ids.push(activeProject.id);
      for (const sp of savedProjects) {
        if (!ids.includes(sp.id)) ids.push(sp.id);
        if (ids.length >= 3) break;
      }
      return ids;
    });
  }, [open, activeProject?.id, savedProjects.length]);

  C.useEffect(() => {
    if (!open) return;
    selectedIds.forEach(pid => {
      if (!loadedMap[pid] && typeof onLoadProjectById === 'function') {
        onLoadProjectById(pid).then(proj => {
          if (proj) setLoadedMap(prev => ({ ...prev, [pid]: proj }));
        }).catch(() => {});
      }
    });
  }, [open, selectedIds.join(',')]);

  const compareProjects = selectedIds.map(pid => pid === activeProject?.id ? activeProject : loadedMap[pid]).filter(Boolean);
  const cmp = C.useMemo(() => compareProjects.length >= 2 ? db67CompareProjects(compareProjects, { referenceId: refId || null, manualUnlinks }) : null, [compareProjects.map(p => p.id + ':' + (p.editRevision || '')).join('|'), refId, manualUnlinks]);

  if (!open) return null;

  const togglePid = (pid) => setSelectedIds(prev => prev.includes(pid) ? prev.filter(x => x !== pid) : [...prev, pid]);
  const filteredRows = (cmp?.rows || []).filter(r => {
    if (filter === 'all') return true;
    if (filter === 'frontend') return r.side === 'frontend';
    if (filter === 'backend') return r.side === 'backend';
    if (filter === 'shared') return r.side === 'shared';
    if (filter === 'missing') return r.hasMissing;
    if (filter === 'unique') return r.isUnique;
    if (filter === 'different') return r.hasDifferent;
    if (filter === 'incomplete') return r.hasIncomplete;
    if (filter === 'broken') return r.hasBroken;
    if (filter === 'unverified') return r.hasUnverified;
    return true;
  });

  const statusTone = s => s === 'Present' ? 'db67-st-ok' : (s === 'Missing' || s === 'Broken') ? 'db67-st-err' : (s === 'Different' || s === 'Incomplete' || s === 'Visual Only') ? 'db67-st-warn' : 'db67-st-muted';

  const copyCmp = (onlyFiltered) => {
    if (!cmp) return;
    const txt = db67CompareToText(cmp, onlyFiltered ? filter : 'All', onlyFiltered ? filteredRows : cmp.rows);
    navigator.clipboard?.writeText(txt).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => {});
  };
  const downloadCmp = (onlyFiltered) => {
    if (!cmp) return;
    const txt = db67CompareToText(cmp, onlyFiltered ? filter : 'All', onlyFiltered ? filteredRows : cmp.rows);
    OM(new Blob([txt], { type: 'text/plain;charset=utf-8' }), 'deboog67-compare-' + (onlyFiltered ? filter : 'full') + '.txt');
  };

  const allChoices = [];
  const seenChoice = new Set();
  if (activeProject) { allChoices.push({ id: activeProject.id, name: activeProject.uploadedName || activeProject.name, kindLabel: activeProject.kindLabel }); seenChoice.add(activeProject.id); }
  for (const sp of savedProjects) if (!seenChoice.has(sp.id)) { allChoices.push({ id: sp.id, name: sp.uploadedName || sp.name, kindLabel: sp.kindLabel }); seenChoice.add(sp.id); }

  return h('div', { className: 'db67-compare-backdrop', onClick: onClose },
    h('div', { className: 'db67-compare-shell', onClick: e => e.stopPropagation() },
      h('div', { className: 'db67-drawer-head' },
        h('div', null, h('h2', null, 'Compare Projects'), h('div', { style: { color: '#64748B', fontSize: 12.5 } }, 'Compare two, three or more frontend, backend, or full-stack projects side by side.')),
        h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
          cmp && h('button', { type: 'button', className: 'db67-btn', onClick: () => copyCmp(filter !== 'all') }, h(copied ? id : hd, { size: 14 }), copied ? 'Copied' : 'Copy'),
          cmp && h('button', { type: 'button', className: 'db67-btn', onClick: () => downloadCmp(false) }, h(_d, { size: 14 }), 'Download Full TXT'),
          cmp && filter !== 'all' && h('button', { type: 'button', className: 'db67-btn', onClick: () => downloadCmp(true) }, 'Download Filtered'),
          h('button', { type: 'button', className: 'db67-btn', onClick: onClose }, h(df, { size: 14 }), 'Close')
        )
      ),
      h('div', { className: 'db95-filter-bar' },
        h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } },
          h('span', { style: { fontWeight: 600, color: '#334155' } }, 'Projects:'),
          allChoices.map(ch =>
            h('label', { key: ch.id, style: { display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: 6, padding: '3px 8px' } },
              h('input', { type: 'checkbox', checked: selectedIds.includes(ch.id), onChange: () => togglePid(ch.id) }),
              h('span', null, ch.name),
              h('small', { style: { color: '#64748B' } }, '(' + (ch.kindLabel || 'Project') + ')')
            )
          ),
          compareProjects.length >= 2 && h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: 6, marginLeft: 'auto' } },
            h('span', { style: { color: '#475569' } }, 'Reference:'),
            h('select', { value: refId, onChange: e => setRefId(e.target.value), style: { border: '1px solid #CBD5E1', borderRadius: 6, padding: '4px 8px', background: '#FFFFFF', fontSize: 13 } },
              h('option', { value: '' }, 'None'),
              compareProjects.map(p => h('option', { key: p.id, value: p.id }, p.uploadedName || p.name))
            )
          )
        ),
        cmp && h('div', { className: 'db95-filter-group' },
          [['all', 'All'], ['frontend', 'Frontend'], ['backend', 'Backend'], ['shared', 'Shared'], ['missing', 'Missing'], ['unique', 'Unique'], ['different', 'Different'], ['incomplete', 'Incomplete'], ['broken', 'Broken'], ['unverified', 'Unverified']].map(([k, lbl]) =>
            h('button', { key: k, type: 'button', className: 'db95-page-btn' + (filter === k ? ' is-active' : ''), onClick: () => setFilter(k) }, lbl)
          )
        )
      ),
      h('div', { className: 'db67-compare-scroll' },
        !cmp ? h('div', { className: 'db67-details-box' }, 'Select at least 2 uploaded or saved projects above to compare them. Upload another file or ZIP anytime without replacing your active project.') : [
          h('div', { key: 'matrix', className: 'db67-sec', style: { overflowX: 'auto' } },
            h('div', { className: 'db67-sec-h' }, h('span', null, 'Feature Matrix (' + filteredRows.length + ' items)'), h('span', { style: { color: '#64748B', fontWeight: 500 } }, 'Click "Split" on any uncertain match to unlink it')),
            h('table', { className: 'db67-table' },
              h('thead', null,
                h('tr', null,
                  h('th', null, 'Side'),
                  h('th', null, 'Page / Module'),
                  h('th', null, 'Feature'),
                  cmp.projects.map(p => h('th', { key: p.id }, p.name + (p.id === cmp.referenceId ? ' (Ref)' : ''), h('div', { style: { fontWeight: 400, fontSize: 11.5, color: '#64748B' } }, p.type)))
                )
              ),
              h('tbody', null,
                filteredRows.slice(0, 250).map(r =>
                  h('tr', { key: r.key },
                    h('td', { style: { textTransform: 'capitalize', color: '#475569' } }, r.side),
                    h('td', null, h('div', { style: { fontWeight: 600 } }, r.page), h('div', { style: { color: '#64748B', fontSize: 12 } }, r.section)),
                    h('td', null, r.title),
                    cmp.projects.map(p => {
                      const cell = r.cells[p.id] || { status: 'Missing' };
                      return h('td', { key: p.id },
                        h('span', { className: 'db67-status-tag ' + statusTone(cell.status) }, cell.status),
                        cell.ruleValue && h('div', { className: 'font-mono', style: { fontSize: 12, marginTop: 3 } }, '= ' + cell.ruleValue),
                        cell.location && h('div', { style: { fontSize: 11.5, color: '#64748B', marginTop: 2 } }, cell.location),
                        cell.itemId && Object.values(r.cells).filter(c => c.itemId).length > 1 && h('button', { type: 'button', className: 'db95-link-act', style: { fontSize: 11.5, marginTop: 2 }, onClick: () => setManualUnlinks(prev => ({ ...prev, [p.id + '|' + cell.itemId]: true })) }, 'Split')
                      );
                    })
                  )
                )
              )
            )
          ),
          cmp.missingVsRef.length > 0 && h('div', { key: 'ref', className: 'db67-sec' },
            h('div', { className: 'db67-sec-h' }, h('span', null, 'Missing Compared With Reference (' + cmp.missingVsRef.length + ')')),
            h('div', { className: 'db67-sec-b' }, cmp.missingVsRef.slice(0, 50).map(r => h('div', { key: r.key }, '• ', h('strong', null, r.page), ' — ', r.title)))
          ),
          cmp.depDiffs.length > 0 && h('div', { key: 'deps', className: 'db67-sec', style: { overflowX: 'auto' } },
            h('div', { className: 'db67-sec-h' }, h('span', null, 'Dependency Differences (' + cmp.depDiffs.length + ')')),
            h('table', { className: 'db67-table' },
              h('thead', null, h('tr', null, h('th', null, 'Package'), cmp.projects.map(p => h('th', { key: p.id }, p.name)))),
              h('tbody', null, cmp.depDiffs.slice(0, 60).map(d => h('tr', { key: d.name }, h('td', { className: 'font-mono' }, d.name), cmp.projects.map(p => h('td', { key: p.id, className: 'font-mono' }, d.versions[p.id])))))
            )
          )
        ]
      )
    )
  );
}
/* ==================== END DEBOOG.67 UNIFIED ENGINE MODULE ==================== */
`;

replaceRange(
  'Replace db64RunMockDataTest with unified DEBOOG.67 Engine Module',
  'async function db64RunMockDataTest(project, options = {}) {',
  '/* ==================== END DEBOOG.66 UNIFIED ENGINE MODULE ==================== */',
  db67EngineCode,
  true
);

// ============================================================================
// 4. PHASE 2: UPGRADE yM() PROJECT CLASSIFICATION (Accept Backend / SQL / Config / Mixed)
// ============================================================================
replaceExact(
  'Upgrade yM() server-only/SQL/config classification',
  `else{let e=!!i&&(o.express||o.fastify||o.koa||n.some(e=>/^(server|app|index)\\.(js|ts)$/.test(e)));x=\`unsupported\`,S=e?\`Server-Only\`:\`Unsupported\`,C=e?\`Backend server project cannot run inside a browser.\`:\`No HTML or React entry file found.\`,r.push({id:\`import-unsupported-kind\`,category:e?\`server-only\`:\`compile\`,severity:\`error\`,title:e?\`Server-only project cannot run in browser\`:\`No HTML or React entry file found\`,explanation:e?\`This project uses backend server code without a browser HTML or React entry point.\`:\`Include an index.html or React component (.jsx/.tsx) file.\`,fixHint:\`Upload a frontend HTML or React project.\`})}`,
  `else{const hasBackendSignal=!!(i&&(o.express||o.fastify||o.koa||o.hono||o['@nestjs/core']||o.pg||o.mysql2||o.mongoose||o['@prisma/client']||o['drizzle-orm']))||n.some(p=>/(?:^|\\/)(?:server|app|api|routes|controllers|services|models|worker|jobs)\\.(?:[cm]?[jt]s|py|go|rb|php)$/i.test(p))||f.some(p=>!e[p].isBinary&&/(?:express\\(|fastify\\(|app\\.(?:get|post|put|delete)\\(|router\\.(?:get|post|put|delete)\\(|http\\.createServer|module\\.exports)/i.test(e[p].content));const hasSqlSignal=n.some(p=>/\\.sql$/i.test(p)||/schema\\.prisma$/i.test(p));const hasCfgSignal=n.some(p=>/\\.(?:json|ya?ml|toml|env|ini)$/i.test(p));if(hasBackendSignal){x=\`backend\`,S=\`Backend Only\`,w=n.find(p=>/(?:^|\\/)(?:server|index|app|main)\\.(?:[cm]?[jt]s|py)$/i.test(p))||f[0]||n[0]||\`\`,C=\`Backend source opened in Source Analysis. Live server execution is not run in browser.\`;}else if(hasSqlSignal){x=\`database\`,S=\`Database / SQL\`,w=n.find(p=>/\\.sql$/i.test(p))||n[0]||\`\`,C=\`Database schema opened in Source Analysis.\`;}else if(hasCfgSignal){x=\`config\`,S=\`Configuration\`,w=n[0]||\`\`,C=\`Configuration files opened in Source Analysis.\`;}else{x=\`mixed\`,S=\`Mixed Files\`,w=n[0]||\`\`,C=\`No browser entry file found. Opened in Source Analysis.\`;}}`
);

// ============================================================================
// 5. PHASE 9B & 10: EXACT DB.95 AUDIT FINDING CARD (db35FindingCard)
// ============================================================================
const newFindingCard = `function db35FindingCard({project,activeRoute,items,audits,routes,onShowElement,onApplyRepair,onPreviewFindingFix,previewingFindingId,isRunning,onExclude,onIgnore,onRetest}){
  const h=C.createElement,f=items[0],multiple=items.length>1;
  const [title,description]=db20FindingText(f);
  const [open,setOpen]=C.useState(false);
  const [techOpen,setTechOpen]=C.useState(false);
  const [copiedOne,setCopiedOne]=C.useState(false);

  const friendlyLoc=x=>{
    if(x.module&&!x.page)return x.module+(x.section&&x.section!==x.module?' · '+x.section:'');
    const raw=db20AuditLocation(x,audits,routes);
    const parts=raw.replace(/ \\([^)]*\\.(?:tsx?|jsx?|html)\\)/gi,'').split(' / ').filter(v=>!/(?:^Source:|^Field \\d+$|[<>]|:nth-|\\s>\\s|\\.(?:tsx?|jsx?|css|html)\\b)/i.test(v));
    if(x.componentName&&/^(?:Entry page|Main|Project files)$/i.test(parts[0]||'')){parts[0]=String(x.componentName).replace(/([a-z])([A-Z])/g,'$1 $2').replace(/Page$/,'').trim()||'Page';}
    return parts.slice(0,2).join(' · ')||(x.file?x.file.split('/').pop():'Location unknown');
  };

  const isError=f.classification==='error'||f.severity==='error';
  const locText=friendlyLoc(f);
  const repeatCount=multiple?items.length:(Number(f.repeatCount)>1?f.repeatCount:0);
  const canShow=!!(f.selector&&f.page&&(routes||[]).some(r=>r.path===f.page));
  const fixProof=C.useMemo(()=>f.repair?.safeAuto?db67VerifyFixCandidate(project,f,activeRoute):{proven:false},[project?.id,project?.editRevision,f.id,activeRoute]);
  const canFix=!!fixProof.proven;

  const whatHappened=f.whatHappened||description||title;
  const whereIsIt=f.whereIsIt||[locText,f.elementLabel,f.file?(f.file+(Number.isInteger(f.line)?':'+f.line:'')):''].filter(Boolean).join(' — ')||'Exact location could not be identified.';
  const whyItMatters=f.whyItMatters||(isError?'Users may hit broken behavior, missing content, or a page failure here.':'This may confuse users or cause layout and reliability problems.');
  const howToFix=f.howToFix||f.fixHint||(canFix?'Click Fix to apply and verify the tested repair on your project copy.':'Inspect the source file shown in technical details and fix the underlying cause manually.');

  return h('div',{className:'db95-issue-row'},
    h('div',{className:'db95-issue-top'},
      h('button',{type:'button',className:'db95-issue-toggle',onClick:()=>setOpen(v=>!v),'aria-expanded':open},
        h(open?ad:td,{size:15,style:{color:'#64748B',flexShrink:0}}),
        h(isError?sd:of,{size:15,style:{color:isError?'#DC2626':'#D97706',flexShrink:0}}),
        h('span',{className:'db95-issue-title',title},title),
        h('span',{className:'db95-issue-loc'},'· '+locText),
        repeatCount>1&&h('span',{className:'db95-issue-cnt'},'· ×'+repeatCount)
      ),
      h('div',{className:'db95-issue-actions'},
        canShow&&h('button',{type:'button',className:'db95-show-btn',onClick:()=>onShowElement?.(f)},h(bd,{size:14}),h('span',null,'Show')),
        canFix&&h('button',{type:'button',className:'db95-fix-btn',disabled:isRunning,onClick:()=>onApplyRepair?.(f)},h(uf,{size:14}),h('span',null,'Fix'))
      )
    ),
    open&&h('div',{className:'db95-issue-body'},
      h('div',{className:'db95-grid-4'},
        h('div',{className:'db95-box'},h('div',{className:'db95-box-h'},'What happened?'),h('p',{className:'db95-box-p'},whatHappened)),
        h('div',{className:'db95-box'},h('div',{className:'db95-box-h'},'Where is it?'),h('p',{className:'db95-box-p'},whereIsIt)),
        h('div',{className:'db95-box'},h('div',{className:'db95-box-h'},'Why does it matter?'),h('p',{className:'db95-box-p'},whyItMatters)),
        h('div',{className:'db95-box'},h('div',{className:'db95-box-h'},'How can I fix it?'),h('p',{className:'db95-box-p'},howToFix))
      ),
      h('div',{className:'db95-tech-bar'},
        h('button',{type:'button',className:'db95-readmore',onClick:()=>setTechOpen(v=>!v)},techOpen?'Hide technical details':'Read More (Technical evidence)'),
        h('div',{className:'db95-sub-actions'},
          onRetest&&h('button',{type:'button',className:'db95-link-act',disabled:isRunning,onClick:()=>onRetest(f)},'Retest'),
          onIgnore&&h('button',{type:'button',className:'db95-link-act',onClick:()=>onIgnore(f)},'Ignore'),
          h('button',{type:'button',className:'db95-link-act',onClick:()=>{navigator.clipboard?.writeText(title+'\\nWhere: '+whereIsIt+'\\nEvidence: '+(f.evidence||f.selector||'')).then(()=>{setCopiedOne(true);setTimeout(()=>setCopiedOne(false),1400);}).catch(()=>{});}},copiedOne?'Copied':'Copy')
        )
      ),
      techOpen&&h('div',{className:'db95-tech-box'},
        h('div',null,h('span',{className:'k'},'Rule: '),f.id||f.category||'audit-check'),
        f.file&&h('div',null,h('span',{className:'k'},'File: '),f.file+(Number.isInteger(f.line)?':'+f.line:'')),
        f.selector&&h('div',null,h('span',{className:'k'},'Selector Path: '),f.selector),
        f.evidence&&h('div',{className:'db95-tech-snip'},String(f.evidence)),
        multiple&&h('div',null,h('span',{className:'k'},'Grouped instances: '),items.length+' similar items in this cause')
      )
    )
  );
}`;

replaceRange(
  'Replace db35FindingCard with exact DB.95 layout + proven Fix rule',
  'function db35FindingCard(',
  'function db35DrawerPage(',
  newFindingCard + '\n'
);

// ============================================================================
// 6. PHASE 9A & 9B: REDESIGNED AUDIT PANEL (dv) — Compact Score + Exact DB.95 Groups + Auto Mock Data + Copy/Download
// ============================================================================
const newAuditPanel = `var dv=({memory,audits,routes,report,contextDirty=false,isRunning,auditProgress,previewingFindingId,onRunAudit,onRecheckFinding,onCancelAudit,onFixAllSafe,onPreviewFindingFix,onApplyRepair,onTrashProject,testReport,onRunTests,onRefreshAfterIgnore,onClose,onShowElement,project,activeRoute,startupHistory=[],onOpenBuildTools,returnState=null,onReturnToPrevious,autoMockReport=null,onRunMockTest})=>{
  const h=C.createElement;
  const [copied,setCopied]=C.useState(false);
  const [sevFilter,setSevFilter]=C.useState('all');
  const [pageFilter,setPageFilter]=C.useState('all');
  const [mockRunning,setMockRunning]=C.useState(false);
  const [localMock,setLocalMock]=C.useState(null);
  const mockReport=localMock||autoMockReport||db67StoreGet(project,'mockData')||null;

  C.useEffect(()=>{setLocalMock(null);setSevFilter('all');setPageFilter('all');},[project?.id,project?.editRevision]);

  const runMockNow=async()=>{
    if(!project||mockRunning)return;
    setMockRunning(true);
    try{
      const res=await db64RunMockDataTest(project,{activeRoute,force:true});
      if(res){setLocalMock(res);dbReportExtra(project,'mock',{result:res});}
    }finally{setMockRunning(false);}
  };

  const allVerified=C.useMemo(()=>{
    const base=(report?.findings||[]).filter(f=>f.bucket==='verified'&&(f.classification==='error'||f.classification==='warning'));
    return base;
  },[report]);

  const filtered=C.useMemo(()=>allVerified.filter(f=>{
    if(sevFilter==='error'&&f.classification!=='error')return false;
    if(sevFilter==='warning'&&f.classification!=='warning')return false;
    if(pageFilter!=='all'){
      const pKey=f.page||f.module||'__project';
      if(pKey!==pageFilter)return false;
    }
    return true;
  }),[allVerified,sevFilter,pageFilter]);

  const errGroups=C.useMemo(()=>db35GroupFindings(filtered.filter(f=>f.classification==='error')),[filtered]);
  const warnGroups=C.useMemo(()=>db35GroupFindings(filtered.filter(f=>f.classification==='warning')),[filtered]);
  const totalErr=allVerified.filter(f=>f.classification==='error').length;
  const totalWarn=allVerified.filter(f=>f.classification==='warning').length;

  const scores=report?.scores||{};
  const completedChecks=Number(scores.completedChecks||0);
  const totalChecks=Number(scores.totalChecks||0);
  const coveragePct=totalChecks>0?Math.round((completedChecks/totalChecks)*100):0;
  const untestedCount=Number(scores.notTested||0)+Number(scores.blocked||0)+Number(scores.manualReview||0);
  const hasEnoughEvidence=completedChecks>0;
  const rawScore=Number.isFinite(scores.overall)?scores.overall:null;
  const isPartial=!hasEnoughEvidence||untestedCount>0||contextDirty||isRunning;
  const displayScore=!hasEnoughEvidence?'—':(isPartial&&rawScore===100?99:rawScore)+'%';
  const scoreTone=!hasEnoughEvidence?'':totalErr>0?'is-bad':(totalWarn>0||isPartial)?'is-warn':'is-good';
  const scoreBarColor=!hasEnoughEvidence?'#94A3B8':totalErr>0?'#DC2626':(totalWarn>0||isPartial)?'#D97706':'#16A34A';
  const scoreLabel=isRunning?(auditProgress?.label||'Checking project…'):!hasEnoughEvidence?'Not enough tests':contextDirty?'Recheck needed':isPartial?'Partial score':totalErr===0?'Verified clean':'Issues found';

  const pageOptions=C.useMemo(()=>{
    const map=new Map();
    for(const r of (routes||[]))map.set(r.path,r.label||r.path);
    for(const f of allVerified){
      const k=f.page||f.module;
      if(k&&!map.has(k))map.set(k,k);
    }
    return Array.from(map.entries());
  },[routes,allVerified]);

  const handleIgnore=(finding)=>{
    db63AddIgnored(project?.id,db36ExclusionKey(finding));
    onRefreshAfterIgnore?.();
  };

  const handleCopyBrief=()=>{
    if(!project||!report)return;
    const text=dbBuildRepairBrief(project,report,testReport,{audits,routes,stale:contextDirty,isRunning,mockReport});
    navigator.clipboard?.writeText(text).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),1600);}).catch(()=>{});
  };
  const handleDownloadFull=()=>{
    if(!project)return;
    LM(project,report,testReport,{audits,routes,stale:contextDirty,isRunning,startupHistory,mockReport});
  };

  return h('div',{className:'db67-audit-wrap'},
    // Phase 9A: Redesigned Compact Score & Coverage Header
    h('div',{className:'db67-score-band'},
      h('div',{className:'db67-score-top'},
        h('div',{className:'db67-score-left'},
          h('span',{className:'db67-score-num '+scoreTone},displayScore),
          h('span',{className:'db67-score-label'},scoreLabel)
        ),
        h('div',{className:'db67-score-actions'},
          isRunning
            ? h('button',{type:'button',className:'db67-btn',onClick:onCancelAudit},'Stop')
            : h('button',{type:'button',className:'db67-btn db67-btn-primary',onClick:onRunAudit},'Recheck')
        )
      ),
      h('div',{className:'db67-score-bar'},h('span',{style:{width:(hasEnoughEvidence?(isPartial&&rawScore===100?99:rawScore):0)+'%',background:scoreBarColor}})),
      h('div',{className:'db67-score-meta'},
        h('span',null,h('strong',null,totalErr),' errors'),
        h('span',null,h('strong',null,totalWarn),' warnings'),
        h('span',null,'Coverage ',h('strong',null,completedChecks+'/'+Math.max(totalChecks,completedChecks)),totalChecks>0?' ('+coveragePct+'%)':''),
        untestedCount>0&&h('span',null,h('strong',null,untestedCount),' untested/blocked')
      ),
      h('details',{className:'db67-details-box'},
        h('summary',null,h('span',null,'Score & coverage details'),h(ad,{size:14})),
        h('div',{className:'db67-details-grid'},
          h('div',{className:'db67-kv'},h('span',null,'Pages checked'),h('strong',null,(report?.pagesAudited?.length||0)+'/'+Math.max(1,(routes||[]).length))),
          h('div',{className:'db67-kv'},h('span',null,'Completed checks'),h('strong',null,completedChecks)),
          h('div',{className:'db67-kv'},h('span',null,'Blocked / Skipped'),h('strong',null,untestedCount)),
          h('div',{className:'db67-kv'},h('span',null,'Mock data'),h('strong',null,mockReport?mockReport.status:(mockRunning?'Testing…':'Pending')))
        ),
        h('p',{style:{marginTop:8,color:'#64748B',fontSize:12.5}},'Assessed score reflects only completed checks. Skipped or blocked checks never earn 100%.')
      )
    ),

    // Phase 9B: Exact DB.95 Filter Bar
    h('div',{className:'db95-filter-bar'},
      h('div',{className:'db95-filter-row'},
        h('div',{className:'db95-filter-group'},
          h('button',{type:'button',className:'db95-fbtn'+(sevFilter==='all'?' is-all-active':''),onClick:()=>setSevFilter('all')},'All ('+allVerified.length+')'),
          totalErr>0&&h('button',{type:'button',className:'db95-fbtn '+(sevFilter==='error'?'is-err-active':'is-err'),onClick:()=>setSevFilter('error')},h(sd,{size:14}),h('span',null,'Confirmed Errors ('+totalErr+')')),
          totalWarn>0&&h('button',{type:'button',className:'db95-fbtn '+(sevFilter==='warning'?'is-warn-active':'is-warn'),onClick:()=>setSevFilter('warning')},h(of,{size:14}),h('span',null,'Warnings to Review ('+totalWarn+')'))
        ),
        returnState&&h('button',{type:'button',className:'db67-btn db67-btn-return',onClick:onReturnToPrevious},h(Wd,{size:14}),h('span',null,'Return'))
      ),
      pageOptions.length>1&&h('div',{className:'db95-filter-group'},
        h('button',{type:'button',className:'db95-page-btn'+(pageFilter==='all'?' is-active':''),onClick:()=>setPageFilter('all')},'All Pages'),
        pageOptions.slice(0,12).map(([key,label])=>
          h('button',{key,type:'button',className:'db95-page-btn'+(pageFilter===key?' is-active':''),onClick:()=>setPageFilter(key)},label)
        )
      )
    ),

    // Phase 9B: ONLY Two Visible Issue Groups (Empty groups hidden!)
    h('div',{className:'db95-list'},
      filtered.length===0
        ? h('div',{style:{padding:'26px 16px',textAlign:'center',color:'#475569'}},
            h(cd,{size:26,style:{color:'#15803D',margin:'0 auto 6px'}}),
            h('div',{style:{fontSize:14,fontWeight:600,color:'#0F172A'}},isRunning?'Checking project…':'No confirmed problems in this view'),
            untestedCount>0&&h('div',{style:{fontSize:12.5,marginTop:4}},untestedCount+' check(s) were blocked or not tested. See Details above or download the full report.')
          )
        : [
            errGroups.length>0&&h('div',{key:'grp-err'},
              h('div',{className:'db95-group-head is-err'},
                h('div',{className:'db95-group-title'},h(sd,{size:15,style:{color:'#DC2626'}}),h('span',null,'Confirmed Errors')),
                h('span',{className:'db95-group-count'},errGroups.reduce((s,g)=>s+g.length,0))
              ),
              errGroups.map(group=>h(db35FindingCard,{key:db35FindingKey(group[0]),project,activeRoute,items:group,audits,routes,onShowElement,onApplyRepair,onPreviewFindingFix,previewingFindingId,isRunning:isRunning||contextDirty,onIgnore:handleIgnore,onRetest:onRecheckFinding}))
            ),
            warnGroups.length>0&&h('div',{key:'grp-warn'},
              h('div',{className:'db95-group-head is-warn'},
                h('div',{className:'db95-group-title'},h(of,{size:15,style:{color:'#D97706'}}),h('span',null,'Warnings to Review')),
                h('span',{className:'db95-group-count'},warnGroups.reduce((s,g)=>s+g.length,0))
              ),
              warnGroups.map(group=>h(db35FindingCard,{key:db35FindingKey(group[0]),project,activeRoute,items:group,audits,routes,onShowElement,onApplyRepair,onPreviewFindingFix,previewingFindingId,isRunning:isRunning||contextDirty,onIgnore:handleIgnore,onRetest:onRecheckFinding}))
            )
          ],

      // Phase 7: Automatic Mock Data Independence Result (Always visible, never silently skipped)
      h('div',{className:'db67-mock-sec'},
        h('div',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}},
          h('strong',null,'Mock Data Independence'),
          h('div',{style:{display:'flex',alignItems:'center',gap:6}},
            mockReport&&h('span',{className:'db67-status-tag '+(mockReport.tone==='independent'?'db67-st-ok':mockReport.tone==='dependent'?'db67-st-err':mockReport.tone==='partial'?'db67-st-warn':'db67-st-muted')},mockReport.status),
            h('button',{type:'button',className:'db67-btn',disabled:mockRunning,onClick:runMockNow},mockRunning?'Testing…':'Retest')
          )
        ),
        mockReport
          ? [
              h('p',{key:'ans',style:{color:'#334155',lineHeight:1.4}},mockReport.answer),
              mockReport.pageResults?.length>0&&h('div',{key:'pgs',style:{display:'grid',gap:6}},
                mockReport.pageResults.map((pr,i)=>
                  h('div',{key:i,className:'db67-mock-row'},
                    h('div',{style:{minWidth:0}},h('strong',null,pr.page),h('div',{style:{color:'#475569',marginTop:2}},pr.detail),pr.howToFix&&h('div',{style:{color:'#334155',marginTop:3}},'How to make independent: '+pr.howToFix)),
                    h('span',{className:'db67-status-tag '+(pr.verdict==='Independent'?'db67-st-ok':pr.verdict==='Dependent'?'db67-st-err':pr.verdict==='Partly Dependent'?'db67-st-warn':'db67-st-muted')},pr.verdict)
                  )
                )
              ),
              mockReport.repairGuidance&&h('div',{key:'guid',style:{fontSize:12.5,color:'#475569'}},mockReport.repairGuidance)
            ]
          : h('p',{style:{color:'#64748B'}},mockRunning?'Testing original vs empty-record states automatically…':'Runs automatically with Audit for every applicable upload.')
      )
    ),

    // Phase 9B & 12: Bottom AI Repair Box (One-word Copy = short brief, Download = full TXT report)
    h('div',{className:'db67-repair-footer'},
      h('div',{className:'db67-repair-footer-txt'},
        h('strong',null,'AI Repair Brief & Full Report'),
        h('span',null,'Copy = short repair prompt · Download = complete TXT report')
      ),
      h('div',{style:{display:'flex',gap:6,flexShrink:0}},
        h('button',{type:'button',className:'db67-btn',disabled:!report,onClick:handleCopyBrief},h(copied?id:hd,{size:14}),copied?'Copied':'Copy'),
        h('button',{type:'button',className:'db67-btn db67-btn-primary',disabled:!project,onClick:handleDownloadFull},h(_d,{size:14}),'Download')
      )
    )
  );
};`;

replaceRange(
  'Replace dv (AuditPanel) with redesigned Score + exact DB.95 Error Layout',
  'var dv=({memory,audits,routes,report,',
  'const db16Cats=[',
  newAuditPanel + '\n'
);

// ============================================================================
// 7. PHASE 10: PROVEN-ONLY FIX BUTTONS IN POLISH DRAWER (db16PolishPanel)
// ============================================================================
replaceExact(
  'Gate Polish drawer Fix buttons through db67VerifyFixCandidate',
  `function db16PolishPanel({memory,report,audits,route,routes,stale=false,isRunning,onRefresh,onShowElement,onApplyRepair,onFixAllSafe,onPreviewFindingFix,previewingFindingId}){const h=C.createElement,[all,setAll]=db35Remember(memory,"all",false),items=(report?.findings||[]).filter(f=>f.classification==='design'&&['visual-issues','design-recommendations'].includes(f.category)&&(all||!f.page||f.page===route)),safe=items.filter(f=>f.repair?.safeAuto);`,
  `function db16PolishPanel({project,memory,report,audits,route,routes,stale=false,isRunning,onRefresh,onShowElement,onApplyRepair,onFixAllSafe,onPreviewFindingFix,previewingFindingId}){const h=C.createElement,[all,setAll]=db35Remember(memory,"all",false),items=(report?.findings||[]).filter(f=>f.classification==='design'&&['visual-issues','design-recommendations'].includes(f.category)&&(all||!f.page||f.page===route)),safe=items.filter(f=>f.repair?.safeAuto&&db67VerifyFixCandidate(project,f,route).proven);`
);

replaceExact(
  'Pass project & activeRoute to db35FindingCard in Polish drawer',
  `...db35GroupFindings(items).map(group=>h(db35FindingCard,{key:db35FindingKey(group[0]),items:group,audits,routes,onShowElement,onApplyRepair,onPreviewFindingFix,previewingFindingId,isRunning:isRunning||stale}))`,
  `...db35GroupFindings(items).map(group=>h(db35FindingCard,{key:db35FindingKey(group[0]),project,activeRoute:route,items:group,audits,routes,onShowElement,onApplyRepair,onPreviewFindingFix,previewingFindingId,isRunning:isRunning||stale}))`
);

// ============================================================================
// 8. PHASE 2 / 3 / 4 / 5 / 6: TOPBAR PROJECT SELECTOR & TOOLS MENU (I_)
// ============================================================================
replaceExact(
  'Add Project Selector & Tools props to I_',
  `I_=({project,activeRoute,onSelectRoute,viewport,onChangeViewport,drawerOpen,drawerPage,onSelectDrawer,onToggleDrawer,onCapturePage,onCaptureElement,hasSelectedElement,isCapturing,onOpenInBrowser,onReload,onTrashProject,onImportClick,onOpenPasteCode,onOpenGitHubImport,onSaveProject,onUndo,onRedo,canUndo,canRedo,onOpenSourceFiles,onOpenDiffExport,onExportHtml,onExportZip,onExportChanges,onExportOriginalZip,onExportReport,canExportHtml,hasUnsavedChanges,auditIssueCount,designCount,testFailCount,savedCount,mobile=false})=>{`,
  `I_=({project,savedProjects=[],onSwitchProject,onDeleteSavedProject,onOpenCompare,hasLoginDetected=false,activeRoute,onSelectRoute,viewport,onChangeViewport,drawerOpen,drawerPage,onSelectDrawer,onToggleDrawer,onCapturePage,onCaptureElement,hasSelectedElement,isCapturing,onOpenInBrowser,onReload,onTrashProject,onImportClick,onOpenPasteCode,onOpenGitHubImport,onSaveProject,onUndo,onRedo,canUndo,canRedo,onOpenSourceFiles,onOpenDiffExport,onExportHtml,onExportZip,onExportChanges,onExportOriginalZip,onExportReport,canExportHtml,hasUnsavedChanges,auditIssueCount,designCount,testFailCount,savedCount,mobile=false})=>{`
);

replaceExact(
  'Enhance Project Selector dropdown & Tools menu in I_',
  `h("button",{type:"button",className:"studio-file-name",title:fileName,"aria-label":"Switch page","aria-expanded":menu==="pages",onClick:()=>toggle("pages")},h("span",null,mobile?"Pages":fileName))),popup("pages",[mobile&&h("div",{key:"filename",className:"studio-mobile-file-title"},fileName),...routes.map(route=>h("button",{key:route.path,type:"button",className:"studio-menu-action"+(route.path===activeRoute?" is-current":""),onClick:run(()=>onSelectRoute(route.path)),title:route.label},h("span",null,route.label),route.path===activeRoute&&icon(id)))],"studio-page-menu"));\nconst Device=P_.find(opt=>opt.id===viewport)?.Icon||Fd;\nconst tools=h("div",{className:"studio-top-tools"},h("div",{className:"studio-top-anchor"},btn("More actions",vd,()=>toggle("actions"),false,"",{"aria-haspopup":"menu","aria-expanded":menu==="actions"}),popup("actions",[action("Captures",kd,()=>onSelectDrawer("captures"),!project),action("Projects",wd,()=>onSelectDrawer("projects")),action(hasUnsavedChanges?"Save changes":"Save snapshot",Kd,onSaveProject,!project),action("Paste code",dd,onOpenPasteCode),action("Import from GitHub",Ed,onOpenGitHubImport),action("Undo",cf,onUndo,!canUndo),action("Redo",Ud,onRedo,!canRedo),action("Source files",pd,onOpenSourceFiles,!project),action("View changes",Dd,onOpenDiffExport,!project),action("Download edited HTML",xd,onExportHtml,!canExportHtml),action("Download edited ZIP",$u,onExportZip,!project),action("Download changed files",$u,onExportChanges,!project),action("Download original ZIP",Ld,onExportOriginalZip,!project),action("Download report",Sd,onExportReport,!project)])),`,
  `h("button",{type:"button",className:"studio-file-name",title:fileName+' ('+(project.kindLabel||'Project')+')',"aria-label":"Switch project or page","aria-expanded":menu==="pages",onClick:()=>toggle("pages")},h("span",null,mobile?"Pages":fileName),!mobile&&h("span",{className:"db67-proj-chip"},project.kindLabel||"Project"))),popup("pages",[h("div",{key:"filename",className:"studio-mobile-file-title"},fileName+" · "+(project.kindLabel||"Project")),routes.length>0&&h("div",{key:"pg-hd",style:{padding:"4px 10px",fontSize:11,fontWeight:700,color:"#64748B",textTransform:"uppercase"}},"Pages"),...routes.map(route=>h("button",{key:"rt_"+route.path,type:"button",className:"studio-menu-action"+(route.path===activeRoute?" is-current":""),onClick:run(()=>onSelectRoute(route.path)),title:route.label},h("span",null,route.label),route.path===activeRoute&&icon(id))),savedProjects.length>0&&h("div",{key:"pr-hd",style:{padding:"6px 10px 4px",marginTop:4,borderTop:"1px solid #E2E8F0",fontSize:11,fontWeight:700,color:"#64748B",textTransform:"uppercase"}},"Projects ("+savedProjects.length+")"),...savedProjects.slice(0,10).map(sp=>h("div",{key:"sp_"+sp.id,style:{display:"flex",alignItems:"center",gap:4}},h("button",{type:"button",style:{flex:1},className:"studio-menu-action"+(sp.id===project?.id?" is-current":""),onClick:run(()=>onSwitchProject?.(sp.id)),title:(sp.uploadedName||sp.name)+" ("+(sp.kindLabel||"Project")+")"},h("span",{className:"truncate"},sp.uploadedName||sp.name),h("small",{style:{color:"#64748B",marginLeft:"auto"}},sp.kindLabel||"")),sp.id!==project?.id&&onDeleteSavedProject&&h("button",{type:"button",title:"Remove project",style:{padding:"4px 6px",color:"#94A3B8",cursor:"pointer"},onClick:e=>{e.stopPropagation();if(window.confirm("Remove "+(sp.uploadedName||sp.name)+"?"))onDeleteSavedProject(sp.id);}},h(af,{size:13})))),h("div",{key:"pr-act",style:{borderTop:"1px solid #E2E8F0",marginTop:4,paddingTop:4}},action("Add another project",lf,onImportClick),action("Compare projects",Dd,onOpenCompare,savedProjects.length<2))],"studio-page-menu"));\nconst Device=P_.find(opt=>opt.id===viewport)?.Icon||Fd;\nconst tools=h("div",{className:"studio-top-tools"},h("div",{className:"studio-top-anchor"},btn("Tools",Xd,()=>toggle("actions"),false,"",{"aria-haspopup":"menu","aria-expanded":menu==="actions"}),popup("actions",[action("Features",Sd,()=>onSelectDrawer("features"),!project),action("Compare",Dd,onOpenCompare,!project&&savedProjects.length<2),action("Assets",Ld,()=>onSelectDrawer("assets"),!project),hasLoginDetected&&action("Login & Demo",Jd,()=>onSelectDrawer("login"),!project),action("Captures",kd,()=>onSelectDrawer("captures"),!project),action("Projects",wd,()=>onSelectDrawer("projects")),action(hasUnsavedChanges?"Save changes":"Save snapshot",Kd,onSaveProject,!project),action("Paste code",dd,onOpenPasteCode),action("Import from GitHub",Ed,onOpenGitHubImport),action("Undo",cf,onUndo,!canUndo),action("Redo",Ud,onRedo,!canRedo),action("Source files",pd,onOpenSourceFiles,!project),action("View changes",Dd,onOpenDiffExport,!project),action("Download edited HTML",xd,onExportHtml,!canExportHtml),action("Download edited ZIP",$u,onExportZip,!project),action("Download changed files",$u,onExportChanges,!project),action("Download original ZIP",Ld,onExportOriginalZip,!project),action("Download report",Sd,onExportReport,!project)].filter(Boolean))),`
);

// ============================================================================
// 9. PHASE 2 & 5: PREVIEW STAGE (V_) — Source Analysis Stage & Local Demo Banner
// ============================================================================
replaceExact(
  'Add onOpenDrawer, demoMode, onExitDemo props to V_',
  `V_=({project:e,build:t,viewport:n,iframeRef:r,iframeKey:i,runtimeLogs:a,onClearRuntimeLogs:o,onOpenCodeFile:s,isPreviewLoading:c,bridgeToken:bridgeToken,mobile=false,panelOpen=false,selecting=false,editing=false})=>{`,
  `V_=({project:e,build:t,viewport:n,iframeRef:r,iframeKey:i,runtimeLogs:a,onClearRuntimeLogs:o,onOpenCodeFile:s,onOpenDrawer,demoMode=false,onExitDemo,onExportDemo,isPreviewLoading:c,bridgeToken:bridgeToken,mobile=false,panelOpen=false,selecting=false,editing=false})=>{`
);

replaceExact(
  'Show Source Analysis stage when backend/SQL/config or preview unavailable',
  `children:!t||!t.html?(0,F.jsxDEV)(N.div,{initial:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{duration:.24,ease:ff},className:\`max-w-md w-full surface-elevated rounded-2xl p-6 mt-14 mx-4\`,children:[(0,F.jsxDEV)(\`h3\`,{className:\`text-sm font-semibold text-[#0A0F1C] mb-1\`,children:\`Preview unavailable\`},void 0,!1,{fileName:z_,lineNumber:264,columnNumber:13},void 0),(0,F.jsxDEV)(\`p\`,{className:\`text-xs text-[#526077] leading-relaxed\`,children:(()=>{const error=t?.diagnostics?.find(d=>d.id.startsWith(\`empty-entry-\`)||d.id.startsWith(\`empty-binding-\`));return error?\`\${error.id.startsWith(\`empty-entry-\`)?\`The main file is empty\`:\`A required file is empty\`}. Restore the complete project export, then recheck Audit.\`:\`Fix the reported build error in Audit or Source to resume live preview.\`;})()},void 0,!1,{fileName:z_,lineNumber:265,columnNumber:13},void 0)]},void 0,!0,{fileName:z_,lineNumber:258,columnNumber:11},void 0):C.createElement('div',{cl`,
  `children:(!t||!t.html||['backend','database','config','assets','mixed'].includes(e?.kind))?C.createElement(db67SourceAnalysisStage,{project:e,onOpenCodeFile:s,onOpenDrawer}):C.createElement(C.Fragment,null,demoMode&&C.createElement('div',{className:'db67-demo-banner'},C.createElement('span',null,'Local Demo Preview — Login hidden locally; external network requests are blocked.'),C.createElement('div',{style:{display:'flex',gap:6}},C.createElement('button',{type:'button',className:'db67-btn',onClick:onExportDemo},'Export Demo'),C.createElement('button',{type:'button',className:'db67-btn db67-btn-primary',onClick:onExitDemo},'Restore Login'))),C.createElement('div',{cl`
);

replaceExact(
  'Close Fragment in V_',
  `onLostPointerCapture:endTouch}))},void 0,!1,{fileName:z_,lineNumber:244,columnNumber:7},void 0)`,
  `onLostPointerCapture:endTouch})))},void 0,!1,{fileName:z_,lineNumber:244,columnNumber:7},void 0)`
);

// ============================================================================
// 10. PHASE 8 & 9C: REMOVE PERMANENT 8-PAGE CAP IN ZM, DEDUPE MISSING ASSETS & ADD BACKEND CHECKS IN KM
// ============================================================================
replaceExact(
  'Remove permanent 8-page cap in ZM()',
  `s=t.maxPages??8,`,
  `s=t.maxPages??Math.max(24,e.routes.length),`
);

replaceExact(
  'Integrate backend static checks & asset deduplication in KM()',
  `let y=qM({findings:c,ignoredCount:ignoredFindings.length,buildOk:!!n?.ok,auditedPageCount:_.length,totalRoutesCount:Math.max(1,t.routes.length),blockedRoutesCount:p.length,skippedCategoriesCount:u.length,testReport:a,build:n,domAudits:i})`,
  `try{const srcA=db67AnalyzeProjectSource(t);for(const si of (srcA.staticIssues||[])){if(!c.some(x=>x.id===si.id))c.push({...si,bucket:'verified',classification:si.severity==='error'?'error':'warning'});}const assetA=db67AnalyzeAssets(t,i,n);for(const ms of (assetA.missing||[])){const already=c.some(x=>(x.evidence||'').includes(ms.path)||(x.title||'').includes(ms.path)||x.category==='visual-issues'&&x.title==='Broken image');if(!already)c.push({id:'asset-missing-'+db67HashText(ms.path),bucket:'verified',classification:'error',severity:'error',category:'code-errors',file:ms.referencedBy[0]||t.entryFile,title:'Missing asset: '+ms.path.split('/').pop(),whatHappened:'A referenced file ('+ms.path+') is missing from the uploaded project.',whereIsIt:'Referenced in '+(ms.referencedBy.join(', ')||'project files'),whyItMatters:'Images, styles, or scripts pointing to this path will fail to load.',howToFix:'Add the missing file at '+ms.path+' or update the reference path.',evidence:'Missing path: '+ms.path});}}catch{}let y=qM({findings:c,ignoredCount:ignoredFindings.length,buildOk:!!n?.ok,auditedPageCount:_.length,totalRoutesCount:Math.max(1,t.routes.length),blockedRoutesCount:p.length,skippedCategoriesCount:u.length,testReport:a,build:n,domAudits:i})`
);

// ============================================================================
// 11. PHASE 12: EXPAND FULL TXT REPORT (dbBuildFullAuditText) WITH ALL SECTIONS
// ============================================================================
const fullReportAppendix = `
  try {
    const srcA = db67AnalyzeProjectSource(project);
    const feat = db67ExtractFeatures(project, audits, testReport);
    const assets = db67AnalyzeAssets(project, audits, null);
    const auth = db67DetectAuth(project);
    const partial = (report?.scores?.notTested || 0) + (report?.scores?.blocked || 0) > 0 || stale || isRunning;
    const extra = [
      '',
      '========================================================================',
      'DEBOOG.67 EXTENDED REPORT' + (partial ? ' [PARTIAL — SOME CHECKS INCOMPLETE]' : ''),
      'Project Type: ' + srcA.projectTypeLabel + ' — ' + srcA.typeExplanation,
      'Source Files (' + Object.keys(project?.files || {}).length + '): ' + Object.keys(project?.files || {}).sort().slice(0, 120).join(', '),
      '',
      '--- FEATURES SUMMARY (Frontend / Backend / Shared) ---',
      db67FeaturesToText(project, feat),
      '',
      '--- ASSETS & DEPENDENCIES ---',
      'Total: ' + assets.summary.total + ' | Passed: ' + assets.summary.passed + ' | Failed: ' + assets.summary.failed + ' | External/Blocked: ' + assets.summary.blocked + ' | Not Tested: ' + assets.summary.notTested + ' | Vendor: ' + assets.vendorCount,
      ...(assets.missing.length ? ['Missing assets:', ...assets.missing.map(m => '  - ' + m.path + ' (referenced in ' + m.referencedBy.join(', ') + ')')] : ['Missing assets: None']),
      ...(assets.duplicates.length ? ['Duplicate assets:', ...assets.duplicates.map(d => '  - ' + d.files.join(' = '))] : ['Duplicate assets: None']),
      ...(assets.external.length ? ['External URLs (not verified offline):', ...assets.external.slice(0, 30).map(e => '  - ' + e.url + ' (from ' + e.from + ')')] : []),
      '',
      '--- MOCK DATA INDEPENDENCE ---',
      mockReport ? ('Overall: ' + mockReport.status + ' — ' + mockReport.answer) : 'Mock data test not completed yet.',
      ...(mockReport?.pageResults?.length ? mockReport.pageResults.map(pr => '  - ' + pr.page + ': ' + pr.verdict + ' — ' + pr.detail + (pr.howToFix ? ' | Repair guidance: ' + pr.howToFix : '')) : []),
      ...(mockReport?.repairGuidance ? ['Repair feasibility: ' + mockReport.repairGuidance] : []),
      '',
      '--- LOGIN, AUTH & SECURITY ---',
      auth.note,
      'Login methods: ' + (auth.methods.join(', ') || 'None') + ' | Password reset: ' + (auth.hasPasswordReset ? 'Yes' : 'No') + ' | Roles: ' + (auth.roles.join(', ') || 'None'),
      '',
      '--- FRONTEND <-> BACKEND CONNECTIONS ---',
      'Matched endpoints: ' + srcA.connections.matched.length + ' | Frontend calls without uploaded backend route: ' + srcA.connections.frontendOnly.length + ' | Backend routes without uploaded frontend call: ' + srcA.connections.backendOnly.length,
      ...srcA.connections.frontendOnly.slice(0, 20).map(c => '  - Frontend only: ' + c.endpoint + ' (' + c.file + ':' + c.line + ') — ' + c.note),
      ...srcA.connections.backendOnly.slice(0, 20).map(c => '  - Backend only: ' + c.method + ' ' + c.path + ' (' + c.file + ':' + c.line + ') — ' + c.note),
      '',
      '--- DESIGN & IMAGE ANALYSIS LIMITS ---',
      'CSS/DOM source values are measured directly when preview renders. Raster image (PNG/JPG/WebP) font guesses are estimates; SVG/source metadata is exact.'
    ];
    return baseReportText + '\\n' + extra.join('\\n');
  } catch {
    return baseReportText;
  }
`;

// Find exact end of dbBuildFullAuditText right before function LM(
const fullAuditStart = html.indexOf('function dbBuildFullAuditText(');
const lmPos = html.indexOf('function LM(', fullAuditStart);
const retIdx = html.lastIndexOf('return ', lmPos);
const retSemi = html.indexOf(';', retIdx);
const origReturn = html.slice(retIdx, retSemi + 1);
const newReturn = `const baseReportText = ${origReturn.slice(7, -1)};\n${fullReportAppendix}`;
html = html.slice(0, retIdx) + newReturn + html.slice(retSemi + 1);
console.log('[OK] Expanded dbBuildFullAuditText with Phase 12 sections');

// ============================================================================
// 12. WIRE EVERYTHING IN IN() (Per-project Undo/Redo, Auto Mock Data, Return point, Demo Mode, Tools Drawers, Compare Modal, Accept all file types)
// ============================================================================
replaceExact(
  'Add DEBOOG.67 state refs & hooks in IN()',
  `const[drawerWidth,setDrawerWidth]=C.useState(null),[auditContextDirty,setAuditContextDirty]=C.useState(false),[auditProgress,setAuditProgress]=C.useState(null);`,
  `const[drawerWidth,setDrawerWidth]=C.useState(null),[auditContextDirty,setAuditContextDirty]=C.useState(false),[auditProgress,setAuditProgress]=C.useState(null);const historyByProjectRef=C.useRef(new Map());const[compareOpen,setCompareOpen]=C.useState(false);const[demoMode,setDemoMode]=C.useState(false);const[returnState,setReturnState]=C.useState(null);const[autoMockReport,setAutoMockReport]=C.useState(null);`
);

// Per-project Undo/Redo history save/restore on Nt() project switch
replaceExact(
  'Preserve per-project Undo/Redo stacks in Nt()',
  `Nt=(0,C.useCallback)(async(e,n=!1)=>{clearTimeout(historyPending.current?.timer);historyPending.current=null;savePreviewScroll();clearTimeout(scrollSaveTimer.current);_t.current=e;`,
  `Nt=(0,C.useCallback)(async(e,n=!1)=>{if(_t.current&&_t.current.id!==e.id){historyByProjectRef.current.set(_t.current.id,{undo:ae,redo:A});}clearTimeout(historyPending.current?.timer);historyPending.current=null;savePreviewScroll();clearTimeout(scrollSaveTimer.current);setDemoMode(false);setReturnState(null);setAutoMockReport(db67StoreGet(e,'mockData')||null);_t.current=e;`
);

replaceExact(
  'Restore per-project Undo/Redo & allow Tools drawer tabs in Nt()',
  `l(e.kind===\`image\`?\`design\`:([\`audit\`,\`edit\`,\`design\`,\`polish\`,\`captures\`,\`projects\`].includes(view.drawer)?view.drawer:\`audit\`)),d(\`visual\`),setDrawerWidth(Number.isFinite(view.width)?Math.max(280,Math.min(760,view.width)):null),s(typeof view.open===\`boolean\`?view.open:window.innerWidth>900),E(null),D([]),k(\`element\`),w([]),oe([]),se([]),`,
  `l(e.kind===\`image\`?\`design\`:([\`audit\`,\`edit\`,\`design\`,\`polish\`,\`captures\`,\`projects\`,\`features\`,\`assets\`,\`login\`].includes(view.drawer)?view.drawer:\`audit\`)),d(\`visual\`),setDrawerWidth(Number.isFinite(view.width)?Math.max(280,Math.min(760,view.width)):null),s(typeof view.open===\`boolean\`?view.open:window.innerWidth>900),E(null),D([]),k(\`element\`),w([]),(()=>{const savedH=historyByProjectRef.current.get(e.id);oe(savedH?.undo||[]);se(savedH?.redo||[]);})(),`
);

// Demo Mode build hook inside Et memo
replaceExact(
  'Support isolated Local Demo mode in Et memo',
  `Et=(0,C.useMemo)(()=>{if(!e)return null;return sM(e,n||\`/\`,m,o&&c===\`edit\`&&u===\`visual\`,{previewStorage:dbPreviewState.get(e.id)||{},persistPreviewStorage:true})},[e?.id,routeKey,m,v]);`,
  `Et=(0,C.useMemo)(()=>{if(!e)return null;if(demoMode){const d=db67BuildDemoHtml(e,n||\`/\`);if(d.ok)return {...d.build,html:d.html};}return sM(e,n||\`/\`,m,o&&c===\`edit\`&&u===\`visual\`,{previewStorage:dbPreviewState.get(e.id)||{},persistPreviewStorage:true})},[e?.id,routeKey,m,v,demoMode]);`
);

// Auto-run Mock Data Independence test inside At() once audit completes
replaceExact(
  'Auto-run Mock Data independence check in At()',
  `}catch(error){if(!a.cancelled)wt(\`Audit could not finish: \${error?.message||error}\`,\`error\`);}`,
  `if(!a.cancelled&&_t.current?.id===e.id&&!i?.singleTarget){try{const mr=await db64RunMockDataTest(e,{signal:a,activeRoute:n});if(mr&&!a.cancelled&&_t.current?.id===e.id){setAutoMockReport(mr);dbReportExtra(e,'mock',{result:mr});}}catch{}}}catch(error){if(!a.cancelled)wt(\`Audit could not finish: \${error?.message||error}\`,\`error\`);}`
);

// Track Return point when Show is clicked in Xt()
replaceExact(
  'Record Return state on Show click in Xt()',
  `Xt=(0,C.useCallback)(e=>{if(!e.selector){wt(\`Source-only issue: no rendered element to show.\`,\`info\`);return;}`,
  `Xt=(0,C.useCallback)(e=>{if(!e.selector){wt(\`Source-only issue: no rendered element to show.\`,\`info\`);return;}setReturnState({route:vt.current,timestamp:Date.now()});`
);

// Allow uploading backend, SQL, config, Python, etc. files in file input
replaceExact(
  'Allow backend, SQL, config, and asset files in file input',
  `accept:\`.html,.htm,.zip,.css,.js,.jsx,.ts,.tsx,.mjs,.cjs,.mts,.cts,.json,.svg,.png,.jpg,.jpeg,.webp,.heic,.heif,.avif,.gif,.bmp\``,
  `accept:\`.html,.htm,.zip,.css,.scss,.less,.js,.jsx,.ts,.tsx,.mjs,.cjs,.mts,.cts,.json,.sql,.py,.go,.rb,.php,.yaml,.yml,.toml,.md,.txt,.svg,.png,.jpg,.jpeg,.webp,.heic,.heif,.avif,.gif,.bmp,.woff,.woff2,.ttf,.otf\``
);

// Wire new props to I_ (TopBar)
replaceExact(
  'Pass Project Selector & Tools props into I_',
  `(0,F.jsxDEV)(I_,{project:e,activeRoute:n,`,
  `(0,F.jsxDEV)(I_,{project:e,savedProjects:Te,hasLoginDetected:!!(e&&db67DetectAuth(e).hasLogin),onSwitchProject:async pid=>{const p=await lN(pid);if(p)await Nt(db28Recover(p),!1);},onDeleteSavedProject:async pid=>{await mN(pid);const list=await cN();Ee(list);},onOpenCompare:()=>setCompareOpen(true),activeRoute:n,`
);

// Wire new props to V_ (PreviewStage)
replaceExact(
  'Pass onOpenDrawer & demo props into V_',
  `(0,F.jsxDEV)(V_,{project:e,build:Et,viewport:i,iframeRef:at,iframeKey:g,bridgeToken:gt,runtimeLogs:S,onClearRuntimeLogs:()=>w([]),onOpenCodeFile:e=>{ie(e),d(\`code\`),l(\`edit\`),s(!0)},isPreviewLoading:b,`,
  `(0,F.jsxDEV)(V_,{project:e,build:Et,viewport:i,iframeRef:at,iframeKey:g,bridgeToken:gt,runtimeLogs:S,onClearRuntimeLogs:()=>w([]),onOpenCodeFile:e=>{ie(e),d(\`code\`),l(\`edit\`),s(!0)},onOpenDrawer:tab=>{l(tab),s(!0)},demoMode,onExitDemo:()=>setDemoMode(false),onExportDemo:async()=>{if(!e)return;const r=await db67ExportDemo(e,n);wt(r.summary,r.ok?'success':'error');},isPreviewLoading:b,`
);

// Wire Return button & Auto Mock Report into dv (Audit Panel)
replaceExact(
  'Pass returnState & autoMockReport into dv',
  `c===\`audit\`&&(0,F.jsxDEV)(dv,{memory:db35PaneMemory(drawerMemory.current,e.id,c),audits:de,routes:e.routes||[],project:e,activeRoute:n,`,
  `c===\`audit\`&&(0,F.jsxDEV)(dv,{memory:db35PaneMemory(drawerMemory.current,e.id,c),audits:de,routes:e.routes||[],project:e,activeRoute:n,returnState,onReturnToPrevious:()=>{if(returnState?.route)Yt(returnState.route);setReturnState(null);},autoMockReport,`
);

// Wire project prop into db16PolishPanel
replaceExact(
  'Pass project prop into db16PolishPanel',
  `(c===\`design\`||c===\`polish\`)&&(0,F.jsxDEV)(c===\`polish\`?db16PolishPanel:db16InventoryPanel,{memory:db35PaneMemory(drawerMemory.current,e.id,c),`,
  `(c===\`design\`||c===\`polish\`)&&(0,F.jsxDEV)(c===\`polish\`?db16PolishPanel:db16InventoryPanel,{project:e,memory:db35PaneMemory(drawerMemory.current,e.id,c),`
);

// Mount Features, Assets, Login drawers inside db35DrawerPage & Compare modal inside IN()
replaceExact(
  'Render Features, Assets, and Login Tools drawers inside db35DrawerPage',
  `c===\`projects\`&&(0,F.jsxDEV)(VM,{`,
  `c===\`features\`&&C.createElement(db67FeaturesPanel,{project:e,audits:de,testReport:pe,onOpenCodeFile:f=>{if(f){ie(f);d(\`code\`);l(\`edit\`);s(!0);}}}),c===\`assets\`&&C.createElement(db67AssetsPanel,{project:e,audits:de,build:Et,onOpenCodeFile:f=>{if(f){ie(f);d(\`code\`);l(\`edit\`);s(!0);}}}),c===\`login\`&&C.createElement(db67LoginPanel,{project:e,demoMode,onSetDemoMode:setDemoMode,onEditLogin:()=>{setDemoMode(false);d(\`visual\`);l(\`edit\`);s(!0);},onExportDemo:async()=>{if(!e)return;const res=await db67ExportDemo(e,n);wt(res.summary,res.ok?'success':'error');},onOpenSourceAnalysis:()=>{d(\`code\`);l(\`edit\`);s(!0);}}),c===\`projects\`&&(0,F.jsxDEV)(VM,{`
);

// Mount Compare Modal cleanly right before the closing of IN()
const inEndAnchor = `function AN(e){`;
replaceExact(
  'Mount db67CompareModal in IN()',
  `zM,{open:qe,title:\`Paste Code\``,
  `db67CompareModal,{open:compareOpen,onClose:()=>setCompareOpen(false),activeProject:e,savedProjects:Te,onLoadProjectById:lN},void 0,!1,{fileName:wN,lineNumber:2099,columnNumber:1},this),(0,F.jsxDEV)(zM,{open:qe,title:\`Paste Code\``
);

// Clean up any stray DEBOOG.66 display strings (without touching bundled libraries)
html = html.replace(/DEBOOG\.66/g, 'DEBOOG.67');

fs.writeFileSync(OUT, html, 'utf8');
const finalBytes = fs.statSync(OUT).size;
console.log(`\nDONE! Wrote ${OUT}`);
console.log(`Size: ${(finalBytes / (1024 * 1024)).toFixed(3)} MB (${finalBytes} bytes, delta ${((finalBytes - originalLen) / 1024).toFixed(1)} KB)`);
