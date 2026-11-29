import fs from 'fs';
import vm from 'vm';

const html = fs.readFileSync('work_deboog/DEBOOG.67.html', 'utf8');
let pass = 0, fail = 0;
function check(name, cond, detail = '') {
  if (cond) { pass++; console.log('[PASS]', name, detail ? '— ' + detail : ''); }
  else { fail++; console.error('[FAIL]', name, detail ? '— ' + detail : ''); }
}

// 1. Version, Size & Clean-File Scan
const bytes = Buffer.byteLength(html, 'utf8');
check('File size under 5 MB', bytes < 5 * 1024 * 1024, (bytes / (1024 * 1024)).toFixed(3) + ' MB');
check('Title updated to DEBOOG.67', html.includes('<title>DEBOOGER2K — DEBOOG.67</title>'));
check('DEBOOG_RELEASE is 67', html.includes('const DEBOOG_RELEASE=67'));
check('Zero leftover DEBOOG.66 strings', !html.includes('DEBOOG.66') && !html.includes('deboog66:'));
check('DB.95 Audit classes present', html.includes('.db95-grid-4') && html.includes('What happened?') && html.includes('Read More (Technical evidence)'));
check('Zero duplicate db67 function declarations', (html.match(/function db67AnalyzeProjectSource\(/g) || []).length === 1 && (html.match(/async function db64RunMockDataTest\(/g) || []).length === 1);

// 2. Full JS Syntax Check on all <script> tags
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
check('Found script blocks', scripts.length >= 2, scripts.length + ' blocks');
scripts.forEach((src, i) => {
  try {
    new vm.Script(src, { filename: `DEBOOG.67.script_${i}.js` });
    check(`Script #${i} valid JS syntax`, true, src.length + ' chars');
  } catch (err) {
    check(`Script #${i} valid JS syntax`, false, err.message);
  }
});

// 3. Extract the DEBOOG.67 engine functions + yM/dbBuildRepairBrief/dbBuildFullAuditText into an isolated VM sandbox for functional smoke checks
const mainScript = scripts[scripts.length - 1];
const engineStart = mainScript.indexOf('/* ==================== DEBOOG.67 UNIFIED ENGINE MODULE ====================');
const engineEnd = mainScript.indexOf('/* ==================== END DEBOOG.67 UNIFIED ENGINE MODULE ====================');
const engineCode = mainScript.slice(engineStart, engineEnd);

const sandbox = {
  console,
  Map, Set, Date, Math, JSON, RegExp, Object, Array, String, Number, Boolean, Error, Promise, URL, Blob,
  TextDecoder, TextEncoder,
  C: { createElement: () => null, useMemo: fn => fn(), useState: v => [v, () => {}], useEffect: () => {} },
  // Minimal stubs for browser-only helpers called inside dry-run or export
  hj: (code) => {
    try { new vm.Script(code); return { errors: [] }; }
    catch (e) { return { errors: [{ line: 1, message: e.message }] }; }
  },
  JM: (project, repair) => {
    if (repair.actionId === 'add-html-title') {
      const f = project.files[repair.payload.filePath];
      const next = f.content.replace('<head>', '<head><title>Fixed Title</title>');
      return { filePath: repair.payload.filePath, summary: 'Added <title>', nextFiles: { ...project.files, [repair.payload.filePath]: { ...f, content: next } } };
    }
    return null;
  },
  sM: () => ({ ok: true, html: '<html><head><title>OK</title></head><body>ok</body></html>', diagnostics: [] }),
  db64DetectMockData: (p) => ({ sources: Object.keys(p.files).some(k => /mock/i.test(k)) ? [{ name: 'mockLeads', file: 'src/mockData.ts', line: 1, dependents: ['src/App.tsx'] }] : [], separationStatus: 'separated' }),
  db64BuildEmptyMockFiles: (f) => f,
  db64BuildMissingMockModuleFiles: () => null,
  dbPreviewCompatibilityLog: () => false,
  DM: s => String(s || 'proj').replace(/[^a-z0-9]+/gi, '-'),
  OM: () => {}
};
vm.createContext(sandbox);
vm.runInContext(engineCode + `\n;globalThis.__exp = { db67AnalyzeProjectSource, db67DetectAuth, db67AnalyzeAssets, db67ExtractFeatures, db67CompareProjects, db67CompareToText, db67FeaturesToText, db67VerifyFixCandidate };`, sandbox);
const exp = sandbox.__exp;

// Fixture A: Frontend HTML + Login + Hidden Formatting Toolbar + Missing/Duplicate/External Assets
const projFrontend = {
  id: 'p_fe',
  name: 'MailApp',
  uploadedName: 'mail-app.zip',
  kind: 'html',
  kindLabel: 'HTML',
  entryFile: 'index.html',
  routes: [{ path: 'index.html', label: 'Email Page', sourceFile: 'index.html' }],
  files: {
    'index.html': {
      path: 'index.html', isBinary: false, size: 1200,
      content: `<!doctype html><html><head><link rel="stylesheet" href="assets/app.css"></head><body>
        <form class="login-screen"><input type="password" placeholder="Password" /><a href="#forgot-password">Forgot password</a><button onclick="login()">Sign in</button></form>
        <section aria-label="Compose Window">
          <button onclick="send()">Send email</button>
          <div class="formatting-toolbar" hidden aria-label="Hidden Formatting Toolbar">
            <button onclick="fmt('bold')">Bold</button>
            <button onclick="fmt('italic')">Italic</button>
            <button onclick="fmt('underline')">Underline</button>
            <button onclick="fmt('link')">Insert link</button>
          </div>
        </section>
        <img src="assets/logo.svg" /><img src="assets/missing-banner.png" /><img src="https://cdn.example.com/ext.png" />
        <script>const MAX_ATTACHMENT_MB = 10; fetch('/api/emails');</script>
      </body></html>`
    },
    'assets/app.css': { path: 'assets/app.css', isBinary: false, size: 80, content: `body { background: url('./logo.svg'); }` },
    'assets/logo.svg': { path: 'assets/logo.svg', isBinary: false, size: 42, content: `<svg xmlns="http://www.w3.org/2000/svg"></svg>` },
    'assets/logo-copy.svg': { path: 'assets/logo-copy.svg', isBinary: false, size: 42, content: `<svg xmlns="http://www.w3.org/2000/svg"></svg>` }
  }
};

// Fixture B: Backend-only Express + SQL
const projBackend = {
  id: 'p_be',
  name: 'MailServer',
  uploadedName: 'mail-server.zip',
  kind: 'backend',
  kindLabel: 'Backend Only',
  entryFile: 'server.js',
  routes: [],
  files: {
    'package.json': { path: 'package.json', isBinary: false, size: 90, content: `{"name":"mail-server","dependencies":{"express":"^4.21.0","pg":"^8.11.0"}}` },
    'server.js': {
      path: 'server.js', isBinary: false, size: 400,
      content: `import express from 'express'; const app = express(); const MAX_ATTACHMENT_MB = 25;
      app.get('/api/emails', (req, res) => { if (req.user.role === 'admin') res.json([]); });
      app.post('/api/emails/send', (req, res) => { res.json({ ok: true }); });`
    },
    'schema.sql': {
      path: 'schema.sql', isBinary: false, size: 120,
      content: `CREATE TABLE emails (id SERIAL PRIMARY KEY, subject TEXT, body TEXT, sent_at TIMESTAMP);`
    }
  }
};

// Fixture C: Full-stack project
const projFullstack = {
  id: 'p_fs',
  name: 'MailFull',
  uploadedName: 'mail-full.zip',
  kind: 'react-vite',
  kindLabel: 'React + Vite',
  entryFile: 'src/App.tsx',
  routes: [{ path: '/', label: 'Email Page', sourceFile: 'src/App.tsx' }],
  files: {
    'package.json': { path: 'package.json', isBinary: false, size: 110, content: `{"name":"mail-full","dependencies":{"react":"^19.0.0","express":"^4.19.0"}}` },
    'src/App.tsx': {
      path: 'src/App.tsx', isBinary: false, size: 320,
      content: `import React from 'react'; const MAX_ATTACHMENT_MB = 10; export default function App(){ fetch('/api/emails'); return <div><button onClick={()=>{}}>Send email</button><button onClick={()=>{}}>Bold</button></div>; }`
    },
    'server/api.js': {
      path: 'server/api.js', isBinary: false, size: 150,
      content: `import express from 'express'; const router = express.Router(); router.get('/api/emails', (req,res)=>res.json([]));`
    }
  }
};

// Run functional smoke checks
const srcBe = exp.db67AnalyzeProjectSource(projBackend);
check('Backend classified as backend', srcBe.projectType === 'backend', srcBe.projectTypeLabel);
check('Backend API routes extracted', srcBe.apiRoutes.length === 2, srcBe.apiRoutes.map(r => r.method + ' ' + r.path).join(', '));
check('SQL table extracted', srcBe.dbTables.length === 1 && srcBe.dbTables[0].name === 'emails', srcBe.dbTables[0]?.columns.join(', '));
check('Business rule extracted with exact value', srcBe.businessRules.some(b => b.name === 'MAX_ATTACHMENT_MB' && b.value === '25'));

const srcFs = exp.db67AnalyzeProjectSource(projFullstack);
check('Full-stack classified as fullstack', srcFs.projectType === 'fullstack', srcFs.projectTypeLabel);
check('Frontend <-> Backend connection matched', srcFs.connections.matched.length === 1);

const assetsFe = exp.db67AnalyzeAssets(projFrontend);
check('Nested & missing asset detected', assetsFe.missing.some(m => m.path === 'assets/missing-banner.png'));
check('Duplicate SVG content detected', assetsFe.duplicates.length === 1 && assetsFe.duplicates[0].files.length === 2);
check('External URL marked Blocked (not assumed working)', assetsFe.external.length === 1 && assetsFe.external[0].status === 'Blocked');

const authFe = exp.db67DetectAuth(projFrontend);
check('Login + Password reset detected', authFe.hasLogin && authFe.hasPasswordReset && authFe.canLocalDemo);

const featFe = exp.db67ExtractFeatures(projFrontend);
const allFeTitles = [];
for (const p of featFe.frontend) for (const s of p.sections) for (const it of s.items) allFeTitles.push(s.section + ": " + it.title);
check("Hidden formatting toolbar expanded into individual actions", allFeTitles.some(t => /Hidden Formatting Toolbar:.*Bold/i.test(t)) && allFeTitles.some(t => /Hidden Formatting Toolbar:.*Italic/i.test(t)) && allFeTitles.some(t => /Hidden Formatting Toolbar:.*Insert link/i.test(t)), allFeTitles.join(" | "));

// 3-project Compare
const cmp3 = exp.db67CompareProjects([projFrontend, projFullstack, projBackend], { referenceId: 'p_fe' });
check('3-project Compare builds matrix', cmp3.projects.length === 3 && cmp3.rows.length > 0, cmp3.rows.length + ' rows');
const italicRow = cmp3.rows.find(r => /Italic/i.test(r.title));
check('Backend-only project marked Not Applicable (not Missing) for frontend action', italicRow?.cells['p_be']?.status === 'Not Applicable' && italicRow?.cells['p_fs']?.status === 'Missing', JSON.stringify(italicRow?.cells));
const ruleRow = cmp3.rows.find(r => /MAX ATTACHMENT MB/i.test(r.title));
check('Business rule difference detected (10 vs 25)', ruleRow?.hasDifferent === true && cmp3.ruleDiffs.length >= 1);
check('Dependency version difference detected (express)', cmp3.depDiffs.some(d => d.name === 'express'));

// Proven Fix vs Unfixable check (Phase 10)
const provenFix = exp.db67VerifyFixCandidate(projFrontend, {
  id: 'missing-title',
  repair: { safeAuto: true, actionId: 'add-html-title', payload: { filePath: 'index.html', title: 'MailApp' } }
}, 'index.html');
const unfixable = exp.db67VerifyFixCandidate(projFrontend, {
  id: 'missing-asset',
  repair: null
}, 'index.html');
check('Proven Fix verified on isolated copy', provenFix.proven === true, provenFix.summary);
check('Unfixable issue gets proven=false (no Fix button)', unfixable.proven === false);

console.log(`\nSMOKE TEST SUMMARY: ${pass} passed, ${fail} failed.`);
if (fail > 0) process.exit(1);
