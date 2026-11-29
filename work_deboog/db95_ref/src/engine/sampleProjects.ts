import { ProjectPage, ConsoleEventItem } from './types';

export interface SampleProjectBundle {
  id: string;
  name: string;
  description: string;
  pages: ProjectPage[];
  initialConsoleEvents: ConsoleEventItem[];
}

const LEADS_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Leads — Acme Workspace</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: #F4F6FB;
      color: #111827;
      padding: 24px;
    }
    .top-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background-color: #FFFFFF;
      padding: 16px 24px;
      border-radius: 10px;
      border: 1px solid #E2E8F0;
      margin-bottom: 20px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
    }
    .brand-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand-title {
      font-size: 20px;
      font-weight: 700;
      color: #0F172A;
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .btn-primary {
      background-color: #3459DD;
      color: #FFFFFF;
      font-size: 14px;
      font-weight: 600;
      padding: 8px 16px;
      border-radius: 6px;
      border: 1px solid #2948B8;
      cursor: pointer;
    }
    .btn-secondary {
      background-color: #FFFFFF;
      color: #334155;
      font-size: 14px;
      font-weight: 500;
      padding: 8px 16px;
      border-radius: 6px;
      border: 1px solid #CBD5E1;
      cursor: pointer;
    }
    /* Tiny low-contrast button for real audit detection */
    .btn-tiny-sync {
      background-color: #E2E8F0;
      color: #94A3B8;
      font-size: 11px;
      font-weight: 500;
      padding: 3px 6px;
      height: 22px;
      border-radius: 4px;
      border: 1px solid #CBD5E1;
      cursor: pointer;
    }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 20px;
    }
    .metric-card {
      background-color: #FFFFFF;
      padding: 18px 20px;
      border-radius: 10px;
      border: 1px solid #E2E8F0;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
    }
    .metric-label {
      font-size: 13px;
      font-weight: 500;
      color: #64748B;
      margin-bottom: 6px;
    }
    .metric-value {
      font-size: 24px;
      font-weight: 700;
      color: #0F172A;
    }
    .filter-section {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background-color: #FFFFFF;
      padding: 14px 20px;
      border-radius: 10px;
      border: 1px solid #E2E8F0;
      margin-bottom: 16px;
      gap: 16px;
    }
    .search-input {
      width: 280px;
      padding: 8px 12px;
      font-size: 14px;
      border: 1px solid #CBD5E1;
      border-radius: 6px;
      color: #0F172A;
      background-color: #F8FAFC;
    }
    .table-card {
      background-color: #FFFFFF;
      border-radius: 10px;
      border: 1px solid #E2E8F0;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
      overflow: hidden;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th.column-title {
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      background-color: #F8FAFC;
      text-align: left;
      padding: 12px 16px;
      border-bottom: 1px solid #E2E8F0;
    }
    td {
      font-size: 14px;
      color: #1E293B;
      padding: 14px 16px;
      border-bottom: 1px solid #F1F5F9;
    }
    .status-qualified {
      color: #15803D;
      font-weight: 600;
      font-size: 13px;
    }
    .status-review {
      color: #B45309;
      font-weight: 600;
      font-size: 13px;
    }
    .avatar-img {
      width: 28px;
      height: 28px;
      border-radius: 14px;
      vertical-align: middle;
      margin-right: 8px;
      background-color: #DBEAFE;
    }
    .modal-backdrop {
      margin-top: 24px;
      background-color: #FFFFFF;
      border: 1px solid #CBD5E1;
      border-radius: 12px;
      padding: 20px;
      max-width: 460px;
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.12);
    }
    .modal-title {
      font-size: 18px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 8px;
    }
    .modal-body {
      font-size: 14px;
      color: #475569;
      margin-bottom: 16px;
    }
  </style>
</head>
<body>
  <header class="top-header" data-section="Top Bar">
    <div class="brand-row">
      <img class="avatar-img" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28'><rect width='28' height='28' rx='14' fill='%233459DD'/></svg>" />
      <h1 class="brand-title">Leads Directory</h1>
    </div>
    <div class="header-actions">
      <button class="btn-tiny-sync" id="sync-btn">Sync CRM</button>
      <button class="btn-secondary" id="export-leads-btn">Export CSV</button>
      <button class="btn-primary" id="add-lead-btn">Add New Lead</button>
    </div>
  </header>

  <section class="summary-grid" data-section="Lead Summary Cards">
    <div class="metric-card">
      <div class="metric-label">Total Active Leads</div>
      <div class="metric-value">1,284</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Qualified This Week</div>
      <div class="metric-value">342</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Booked Demos</div>
      <div class="metric-value">89</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Average Deal Value</div>
      <div class="metric-value">$14,500</div>
    </div>
  </section>

  <section class="filter-section" data-section="Search and Filters">
    <input type="text" class="search-input" placeholder="Search leads by name or company..." />
    <div class="header-actions">
      <a href="#" class="btn-secondary" style="text-decoration:none;">Saved Views</a>
      <button class="btn-secondary">Filter Stage</button>
    </div>
  </section>

  <section class="table-card" data-section="Leads Table">
    <table>
      <thead>
        <tr>
          <th class="column-title">Lead Name</th>
          <th class="column-title">Company</th>
          <th class="column-title">Stage</th>
          <th class="column-title">Owner</th>
          <th class="column-title">Source</th>
          <th class="column-title">Est. Value</th>
          <th class="column-title">Last Activity</th>
          <th class="column-title">Location</th>
          <th class="column-title">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Clara Vance</td>
          <td>Northwind Systems</td>
          <td><span class="status-qualified">Qualified</span></td>
          <td>Alex Rivera</td>
          <td>Inbound Demo</td>
          <td>$28,000</td>
          <td>2 hours ago</td>
          <td>Austin, TX</td>
          <td><button class="btn-secondary" id="duplicate-action-id">Open</button></td>
        </tr>
        <tr>
          <td>Marcus Sterling</td>
          <td>Vanguard Logistics</td>
          <td><span class="status-review">In Review</span></td>
          <td>Samira Patel</td>
          <td>Partner Referral</td>
          <td>$42,500</td>
          <td>Yesterday</td>
          <td>Chicago, IL</td>
          <td><button class="btn-secondary" id="duplicate-action-id">Open</button></td>
        </tr>
        <tr>
          <td>Elena Rostova</td>
          <td>Kestrel Robotics</td>
          <td><span class="status-qualified">Qualified</span></td>
          <td>Alex Rivera</td>
          <td>Product Trial</td>
          <td>$19,200</td>
          <td>3 days ago</td>
          <td>Seattle, WA</td>
          <td><button class="btn-secondary">Open</button></td>
        </tr>
      </tbody>
    </table>
  </section>

  <div class="modal-backdrop" role="dialog" data-modal="Import Leads Modal" data-section="Import Leads Popup">
    <h2 class="modal-title">Import Leads from Spreadsheet</h2>
    <p class="modal-body">Upload a CSV file to match columns with your Leads table automatically.</p>
    <div class="header-actions">
      <button class="btn-primary">Choose CSV File</button>
      <button class="btn-secondary">Cancel</button>
    </div>
  </div>
</body>
</html>`;

const EMAIL_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Email — Acme Workspace</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: #F4F6FB;
      color: #0F172A;
      padding: 24px;
    }
    .email-layout {
      display: grid;
      grid-template-columns: 300px 1fr;
      gap: 20px;
    }
    .inbox-list-card {
      background-color: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 16px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
    }
    .section-heading {
      font-size: 16px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 12px;
    }
    .thread-item {
      padding: 12px;
      border-radius: 8px;
      border: 1px solid #E2E8F0;
      margin-bottom: 10px;
      background-color: #F8FAFC;
    }
    .thread-sender {
      font-size: 14px;
      font-weight: 600;
      color: #0F172A;
      margin-bottom: 4px;
    }
    .thread-preview {
      font-size: 13px;
      color: #64748B;
    }
    .composer-card {
      background-color: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 24px;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
    }
    .composer-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 16px;
      margin-bottom: 16px;
      border-bottom: 1px solid #E2E8F0;
    }
    .composer-title {
      font-size: 18px;
      font-weight: 700;
      color: #0F172A;
    }
    .field-row {
      margin-bottom: 14px;
    }
    .field-label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      margin-bottom: 6px;
    }
    .text-input {
      width: 100%;
      padding: 10px 12px;
      font-size: 14px;
      border: 1px solid #CBD5E1;
      border-radius: 6px;
      color: #0F172A;
      background-color: #FFFFFF;
    }
    .message-box {
      width: 100%;
      height: 160px;
      padding: 12px;
      font-size: 14px;
      line-height: 1.5;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      color: #0F172A;
      margin-bottom: 16px;
    }
    .composer-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .button-group {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .send-button {
      background-color: #3459DD;
      color: #FFFFFF;
      font-size: 14px;
      font-weight: 600;
      padding: 8px 18px;
      border-radius: 6px;
      border: 1px solid #2948B8;
      cursor: pointer;
    }
    .draft-button {
      background-color: #F8FAFC;
      color: #334155;
      font-size: 14px;
      font-weight: 500;
      padding: 8px 14px;
      border-radius: 6px;
      border: 1px solid #CBD5E1;
      cursor: pointer;
    }
    .schedule-modal {
      margin-top: 20px;
      padding: 18px;
      border-radius: 10px;
      background-color: #F8FAFC;
      border: 1px solid #CBD5E1;
    }
  </style>
</head>
<body>
  <div class="email-layout">
    <aside class="inbox-list-card" data-section="Inbox Sidebar">
      <h2 class="section-heading">Recent Messages</h2>
      <div class="thread-item">
        <div class="thread-sender">Clara Vance — Northwind</div>
        <div class="thread-preview">Updated security questionnaire attached for review.</div>
      </div>
      <div class="thread-item">
        <div class="thread-sender">Marcus Sterling — Vanguard</div>
        <div class="thread-preview">Can we move Friday's onboarding call to 2:00 PM?</div>
      </div>
      <div class="thread-item">
        <div class="thread-sender">Elena Rostova — Kestrel</div>
        <div class="thread-preview">Approved the annual seat expansion contract.</div>
      </div>
    </aside>

    <main class="composer-card" data-section="Email Composer">
      <div class="composer-header">
        <h1 class="composer-title">Compose Follow-Up Email</h1>
        <button class="draft-button">Save Draft</button>
      </div>

      <div class="field-row">
        <label class="field-label" for="recipient-email">Recipient Email</label>
        <input id="recipient-email" type="email" class="text-input" value="clara.vance@northwind.io" />
      </div>

      <div class="field-row">
        <!-- Input intentionally missing label for real Audit detection -->
        <input type="text" class="text-input" placeholder="CC or BCC team members..." value="" />
      </div>

      <div class="field-row">
        <label class="field-label" for="email-subject">Subject Line</label>
        <input id="email-subject" type="text" class="text-input" value="Next steps for Northwind Q4 deployment" />
      </div>

      <textarea class="message-box" aria-label="Email Message Body">Hi Clara,

Thanks for walking through the rollout plan today. I have attached the updated implementation timeline and security checklist so your engineering team can review before Tuesday.

Best regards,
Alex Rivera</textarea>

      <div class="composer-footer">
        <div class="button-group">
          <button class="send-button" id="send-email-btn">Send</button>
          <button class="draft-button" id="attach-file-btn">Attach File</button>
        </div>
        <a href="" class="draft-button" style="text-decoration:none;">Manage Signatures</a>
      </div>

      <div class="schedule-modal" role="dialog" data-modal="Schedule Send Popup" data-section="Schedule Send Modal">
        <h3 class="section-heading">Schedule Send Time</h3>
        <p class="thread-preview" style="margin-bottom: 12px;">Pick when this email should leave your outbox automatically.</p>
        <div class="button-group">
          <button class="send-button">Send Tomorrow 9:00 AM</button>
          <button class="draft-button">Pick Custom Date</button>
        </div>
      </div>
    </main>
  </div>
</body>
</html>`;

const ANALYTICS_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Analytics — Acme Workspace</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: #F4F6FB;
      color: #0F172A;
      padding: 24px;
    }
    .page-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background-color: #FFFFFF;
      padding: 16px 24px;
      border-radius: 10px;
      border: 1px solid #E2E8F0;
      margin-bottom: 20px;
    }
    .page-title {
      font-size: 20px;
      font-weight: 700;
      color: #0F172A;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 18px;
      margin-bottom: 20px;
    }
    .kpi-card {
      background-color: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 20px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
    }
    .kpi-heading {
      font-size: 13px;
      font-weight: 600;
      color: #64748B;
      margin-bottom: 8px;
    }
    .kpi-number {
      font-size: 28px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 6px;
    }
    .kpi-trend {
      font-size: 13px;
      font-weight: 600;
      color: #15803D;
    }
    .report-panel {
      background-color: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 24px;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
    }
    .bar-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #F1F5F9;
      font-size: 14px;
    }
    .action-btn {
      background-color: #3459DD;
      color: #FFFFFF;
      font-size: 14px;
      font-weight: 600;
      padding: 8px 16px;
      border-radius: 6px;
      border: 1px solid #2948B8;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <header class="page-bar" data-section="Analytics Header">
    <h1 class="page-title">Revenue & Conversion Analytics</h1>
    <button class="action-btn">Download PDF Report</button>
  </header>

  <section class="kpi-grid" data-section="KPI Cards">
    <div class="kpi-card">
      <div class="kpi-heading">Monthly Recurring Revenue</div>
      <div class="kpi-number">$184,200</div>
      <div class="kpi-trend">+14.2% vs last month</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-heading">Lead-to-Close Rate</div>
      <div class="kpi-number">26.8%</div>
      <div class="kpi-trend">+3.1% vs last month</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-heading">Net Retention</div>
      <div class="kpi-number">118%</div>
      <div class="kpi-trend">Above quarterly target</div>
    </div>
  </section>

  <section class="report-panel" data-section="Channel Breakdown">
    <h2 style="font-size: 16px; font-weight: 700; margin-bottom: 12px;">Acquisition Channels</h2>
    <div class="bar-row">
      <span>Inbound Product Trials</span>
      <strong>$92,400 (50%)</strong>
    </div>
    <div class="bar-row">
      <span>Enterprise Outbound</span>
      <strong>$58,100 (32%)</strong>
    </div>
    <div class="bar-row">
      <span>Partner Ecosystem</span>
      <strong>$33,700 (18%)</strong>
    </div>
  </section>
</body>
</html>`;

const SETTINGS_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Settings — Acme Workspace</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: #F4F6FB;
      color: #0F172A;
      padding: 24px;
    }
    .settings-card {
      background-color: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 10px;
      padding: 24px;
      max-width: 720px;
      margin-bottom: 20px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
    }
    .settings-title {
      font-size: 18px;
      font-weight: 700;
      color: #0F172A;
      margin-bottom: 6px;
    }
    .settings-desc {
      font-size: 14px;
      color: #64748B;
      margin-bottom: 18px;
    }
    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 18px;
    }
    .input-label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      margin-bottom: 6px;
    }
    .input-box {
      width: 100%;
      padding: 8px 12px;
      font-size: 14px;
      border: 1px solid #CBD5E1;
      border-radius: 6px;
      color: #0F172A;
    }
    .save-btn {
      background-color: #3459DD;
      color: #FFFFFF;
      font-size: 14px;
      font-weight: 600;
      padding: 8px 16px;
      border-radius: 6px;
      border: 1px solid #2948B8;
      cursor: pointer;
    }
    .danger-modal {
      background-color: #FEF2F2;
      border: 1px solid #FECACA;
      border-radius: 10px;
      padding: 20px;
      max-width: 720px;
    }
    .danger-btn {
      background-color: #DC2626;
      color: #FFFFFF;
      font-size: 14px;
      font-weight: 600;
      padding: 8px 16px;
      border-radius: 6px;
      border: 1px solid #B91C1C;
      cursor: pointer;
      margin-top: 12px;
    }
  </style>
</head>
<body>
  <section class="settings-card" data-section="Workspace Profile">
    <h1 class="settings-title">Workspace Settings</h1>
    <p class="settings-desc">Update your team name, support address, and notification rules.</p>
    <div class="form-grid">
      <div>
        <label class="input-label" for="ws-name">Workspace Name</label>
        <input id="ws-name" class="input-box" type="text" value="Acme CRM Production" />
      </div>
      <div>
        <label class="input-label" for="ws-email">Support Email</label>
        <input id="ws-email" class="input-box" type="email" value="support@acmecrm.io" />
      </div>
    </div>
    <button class="save-btn">Save Changes</button>
  </section>

  <div class="danger-modal" role="dialog" data-modal="Archive Workspace Confirmation" data-section="Danger Zone Modal">
    <h2 class="settings-title" style="color: #991B1B;">Archive Workspace</h2>
    <p class="settings-desc" style="color: #7F1D1D; margin-bottom: 4px;">Archiving hides all active leads until an administrator restores access.</p>
    <button class="danger-btn">Archive Workspace</button>
  </div>
</body>
</html>`;

export const DEFAULT_PROJECT_BUNDLE: SampleProjectBundle = {
  id: 'acme-crm-workspace',
  name: 'Acme CRM Web App',
  description: 'Multi-page customer workspace with Leads, Email, Analytics, and Settings.',
  pages: [
    {
      id: 'leads',
      name: 'Leads',
      fileName: 'leads.html',
      html: LEADS_HTML,
      originalHtml: LEADS_HTML,
      lastModified: Date.now() - 3600_000,
    },
    {
      id: 'email',
      name: 'Email',
      fileName: 'email.html',
      html: EMAIL_HTML,
      originalHtml: EMAIL_HTML,
      lastModified: Date.now() - 1800_000,
    },
    {
      id: 'analytics',
      name: 'Analytics',
      fileName: 'analytics.html',
      html: ANALYTICS_HTML,
      originalHtml: ANALYTICS_HTML,
      lastModified: Date.now() - 900_000,
    },
    {
      id: 'settings',
      name: 'Settings',
      fileName: 'settings.html',
      html: SETTINGS_HTML,
      originalHtml: SETTINGS_HTML,
      lastModified: Date.now() - 300_000,
    },
  ],
  initialConsoleEvents: [
    {
      id: 'console-1',
      pageId: 'leads',
      pageName: 'Leads',
      level: 'error',
      message: "Uncaught TypeError: Cannot read properties of undefined (reading 'exportCsv')",
      sourceLocation: 'leads.html:194 (onClick #export-leads-btn)',
      timestamp: '10:41:12 AM',
      repeatCount: 3,
      stackDetails:
        "TypeError: Cannot read properties of undefined (reading 'exportCsv')\n    at HTMLButtonElement.handleExport (leads.html:194:22)\n    at HTMLButtonElement.dispatch (leads.html:140:9)",
    },
    {
      id: 'console-2',
      pageId: 'email',
      pageName: 'Email',
      level: 'warn',
      message: 'Attachment uploader initialized without maxFileSize limit; defaulting to 10MB.',
      sourceLocation: 'email.html:168 (#attach-file-btn)',
      timestamp: '10:42:05 AM',
      repeatCount: 2,
      stackDetails:
        'Warning: AttachmentConfig.maxFileSize is missing in EmailComposer.init (email.html:168:14)',
    },
  ],
};
