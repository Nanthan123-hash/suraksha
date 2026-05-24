/* ============================
   BehaviorShield — Dashboard JS
   ============================ */

// ---- Clock ----
function updateClock() {
  const el = document.getElementById('topbarTime');
  if (el) el.textContent = new Date().toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', day: 'numeric', month: 'short' });
}
setInterval(updateClock, 1000);
updateClock();

// ---- Panel Navigation ----
document.querySelectorAll('.snav').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const panelId = link.dataset.panel;
    document.querySelectorAll('.snav').forEach(l => l.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    link.classList.add('active');
    const panel = document.getElementById('panel-' + panelId);
    if (panel) panel.classList.add('active');
    document.getElementById('panelTitle').textContent = {
      overview: 'System Overview',
      behavior: 'Behavioral Monitor',
      documents: 'Document Forensics',
      compliance: 'Compliance MAPs',
      sessions: 'Active Sessions'
    }[panelId] || 'Dashboard';
  });
});

// ---- Minimal Chart Engine ----
function drawLineChart(canvasId, datasets, labels, opts = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width = canvas.offsetWidth;
  const H = canvas.height = canvas.offsetHeight || 160;
  canvas.width = W; canvas.height = H;

  ctx.clearRect(0, 0, W, H);
  const pad = { t: 10, r: 15, b: 30, l: 40 };
  const cw = W - pad.l - pad.r;
  const ch = H - pad.t - pad.b;

  const allVals = datasets.flatMap(d => d.data);
  const minV = opts.min !== undefined ? opts.min : Math.min(...allVals) * 0.95;
  const maxV = opts.max !== undefined ? opts.max : Math.max(...allVals) * 1.05;

  // Grid
  ctx.strokeStyle = 'rgba(30,45,69,0.8)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (ch / 4) * i;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + cw, y); ctx.stroke();
    const val = maxV - ((maxV - minV) / 4) * i;
    ctx.fillStyle = 'rgba(90,106,133,0.8)';
    ctx.font = '10px DM Mono';
    ctx.textAlign = 'right';
    ctx.fillText(val.toFixed(0), pad.l - 5, y + 4);
  }

  // X labels
  if (labels && labels.length) {
    ctx.fillStyle = 'rgba(90,106,133,0.8)';
    ctx.font = '10px DM Mono';
    ctx.textAlign = 'center';
    const step = Math.floor(labels.length / 6);
    labels.forEach((l, i) => {
      if (i % step === 0) {
        const x = pad.l + (i / (labels.length - 1)) * cw;
        ctx.fillText(l, x, H - 5);
      }
    });
  }

  // Lines
  datasets.forEach(ds => {
    const data = ds.data;
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = pad.l + (i / (data.length - 1)) * cw;
      const y = pad.t + ch - ((v - minV) / (maxV - minV)) * ch;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = ds.color || '#00d4ff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Fill under
    if (ds.fill) {
      const x0 = pad.l, xN = pad.l + cw;
      ctx.lineTo(xN, pad.t + ch);
      ctx.lineTo(x0, pad.t + ch);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ch);
      grad.addColorStop(0, ds.fill + '40');
      grad.addColorStop(1, ds.fill + '00');
      ctx.fillStyle = grad;
      ctx.fill();
    }
  });
}

// ---- Generate fake data ----
function genScores(n, base, noise) {
  return Array.from({length: n}, () => Math.max(0, Math.min(100, base + (Math.random()-0.5)*noise)));
}
function timeLabels(n) {
  const now = new Date();
  return Array.from({length: n}, (_, i) => {
    const t = new Date(now - (n-1-i) * 5 * 60 * 1000);
    return `${t.getHours().toString().padStart(2,'0')}:${t.getMinutes().toString().padStart(2,'0')}`;
  });
}

let trustData = genScores(24, 90, 12);
let anomalyData = Array.from({length: 24}, (_, i) => i === 8 || i === 19 ? 3 : Math.random() < 0.1 ? 1 : 0);
const labels = timeLabels(24);

function renderCharts() {
  drawLineChart('trustChart', [
    { data: trustData, color: '#00d4ff', fill: '#00d4ff' }
  ], labels, { min: 50, max: 105 });

  drawLineChart('anomalyChart', [
    { data: anomalyData, color: '#ff3b5c', fill: '#ff3b5c' }
  ], labels, { min: 0, max: 5 });
}
renderCharts();
window.addEventListener('resize', renderCharts);

// ---- Events Table ----
const EVENTS = [
  { time: '10:24:31', user: 'USR-8821', event: 'Login — Behavioral Match', score: '94.2', action: 'ALLOW', cls: 'safe' },
  { time: '10:19:07', user: 'USR-3341', event: 'Document Scan — Forgery Detected', score: '87.3%', action: 'FLAGGED', cls: 'warn' },
  { time: '10:11:52', user: 'USR-7712', event: 'Behavioral Anomaly — Account Takeover', score: '31.4', action: 'BLOCKED', cls: 'block' },
  { time: '10:08:14', user: 'USR-5590', event: 'Login — Behavioral Match', score: '91.8', action: 'ALLOW', cls: 'safe' },
  { time: '09:58:33', user: 'USR-9982', event: 'Document Scan — Clean', score: '2.1%', action: 'CLEAN', cls: 'safe' },
  { time: '09:51:09', user: 'USR-2271', event: 'High Anomaly Score — Step-Up Auth', score: '58.7', action: 'CHALLENGE', cls: 'warn' },
  { time: '09:41:18', user: 'USR-6644', event: 'Login — Behavioral Match', score: '96.3', action: 'ALLOW', cls: 'safe' },
];

function populateEvents() {
  const tbody = document.getElementById('eventsBody');
  if (!tbody) return;
  tbody.innerHTML = EVENTS.map(e => `
    <tr>
      <td style="font-family:var(--font-mono);font-size:0.78rem">${e.time}</td>
      <td style="font-family:var(--font-mono);font-size:0.78rem;color:var(--accent)">${e.user}</td>
      <td>${e.event}</td>
      <td style="font-family:var(--font-mono);font-size:0.78rem">${e.score}</td>
      <td><span class="badge ${e.cls}">${e.action}</span></td>
    </tr>
  `).join('');
}
populateEvents();

// ---- Live Behavior Chart ----
let behaviorPoints = genScores(30, 90, 10);
let behaviorMode = 'safe';

function renderBehaviorChart() {
  const canvas = document.getElementById('behaviorChart');
  if (!canvas) return;
  canvas.width = canvas.offsetWidth;
  canvas.height = 200;
  drawLineChart('behaviorChart', [
    { data: behaviorPoints, color: behaviorMode === 'safe' ? '#00ff88' : behaviorMode === 'warn' ? '#ffaa00' : '#ff3b5c', fill: behaviorMode === 'safe' ? '#00ff88' : behaviorMode === 'warn' ? '#ffaa00' : '#ff3b5c' }
  ], timeLabels(30), { min: 0, max: 110 });
}

let behaviorInterval;
function startBehaviorFeed() {
  clearInterval(behaviorInterval);
  behaviorInterval = setInterval(() => {
    let next;
    if (behaviorMode === 'safe') next = 85 + Math.random() * 15;
    else if (behaviorMode === 'warn') next = 50 + Math.random() * 25;
    else next = 15 + Math.random() * 30;
    behaviorPoints.shift();
    behaviorPoints.push(next);

    const avg = behaviorPoints.slice(-5).reduce((a,b) => a+b, 0) / 5;
    document.getElementById('liveScore').textContent = avg.toFixed(1);

    const bars = ['keystroke', 'mouse', 'touch', 'scroll', 'cursor'];
    bars.forEach(b => {
      let val;
      if (behaviorMode === 'safe') val = 80 + Math.random() * 19;
      else if (behaviorMode === 'warn') val = 45 + Math.random() * 30;
      else val = 15 + Math.random() * 30;
      const barEl = document.getElementById('bar-' + b);
      const valEl = document.getElementById('val-' + b);
      if (barEl) { barEl.style.width = val.toFixed(0) + '%'; barEl.style.background = behaviorMode === 'safe' ? 'var(--accent3)' : behaviorMode === 'warn' ? 'var(--warn)' : 'var(--danger)'; }
      if (valEl) valEl.textContent = val.toFixed(0) + '%';
    });

    const scoreEl = document.getElementById('liveScore');
    const statusEl = document.getElementById('liveStatus');
    if (scoreEl) scoreEl.style.color = behaviorMode === 'safe' ? 'var(--accent3)' : behaviorMode === 'warn' ? 'var(--warn)' : 'var(--danger)';
    if (statusEl) {
      statusEl.className = 'lsc-status ' + behaviorMode;
      statusEl.textContent = behaviorMode === 'safe' ? 'SECURE' : behaviorMode === 'warn' ? 'SUSPICIOUS' : 'THREAT DETECTED';
    }

    // Threat level
    const tl = document.getElementById('threatLevel');
    if (tl) {
      const dot = tl.querySelector('.tl-dot');
      dot.className = 'tl-dot ' + behaviorMode;
      tl.querySelector('span:last-child').textContent = 'Threat: ' + (behaviorMode === 'safe' ? 'LOW' : behaviorMode === 'warn' ? 'MEDIUM' : 'HIGH');
    }

    renderBehaviorChart();
  }, 600);
}

document.getElementById('simSafe')?.addEventListener('click', () => { behaviorMode = 'safe'; startBehaviorFeed(); });
document.getElementById('simWarn')?.addEventListener('click', () => { behaviorMode = 'warn'; startBehaviorFeed(); });
document.getElementById('simAttack')?.addEventListener('click', () => { behaviorMode = 'danger'; startBehaviorFeed(); });

startBehaviorFeed();

// ---- Document Forensics ----
const DOC_SCENARIOS = [
  {
    name: 'BankStatement_Mar2024.pdf',
    type: 'Bank Statement',
    score: 87.3,
    flagged: true,
    findings: [
      { label: 'Font Consistency', ok: false, detail: 'Mixed fonts detected: Arial + Calibri', icon: '✗' },
      { label: 'Timestamp Validity', ok: false, detail: 'Date mismatch: Doc Apr 2024 / Metadata Jan 2023', icon: '✗' },
      { label: 'Copy-Paste Artifacts', ok: false, detail: 'Character spacing anomalies on pg 3', icon: '✗' },
      { label: 'Metadata Integrity', ok: true, detail: 'PDF metadata fields intact', icon: '✓' },
      { label: 'OCR Consistency', ok: true, detail: 'Visible text matches text layer', icon: '✓' },
      { label: 'Signature Authenticity', ok: true, detail: 'Digital signature chain valid', icon: '✓' },
    ],
    route: 'Fraud Investigation Unit'
  },
  {
    name: 'LandRecord_Survey.pdf',
    type: 'Land Record',
    score: 12.1,
    flagged: false,
    findings: [
      { label: 'Font Consistency', ok: true, detail: 'Uniform font throughout', icon: '✓' },
      { label: 'Timestamp Validity', ok: true, detail: 'All timestamps consistent', icon: '✓' },
      { label: 'Copy-Paste Artifacts', ok: true, detail: 'No spacing anomalies found', icon: '✓' },
      { label: 'Metadata Integrity', ok: true, detail: 'Metadata intact', icon: '✓' },
      { label: 'OCR Consistency', ok: true, detail: 'Text layer matches', icon: '✓' },
    ],
    route: 'Auto-approved'
  }
];

let scanTimeout;
function runDocScan() {
  const area = document.getElementById('docUploadArea');
  const results = document.getElementById('docResults');
  if (!area || !results) return;

  const scenario = DOC_SCENARIOS[Math.floor(Math.random() * DOC_SCENARIOS.length)];
  area.style.display = 'none';
  results.style.display = 'block';

  let progress = 0;
  results.innerHTML = `
    <div class="scan-progress">
      <div class="sp-label">SCANNING: ${scenario.name}</div>
      <div class="sp-track"><div class="sp-fill" id="scanFill" style="width:0%"></div></div>
    </div>
    <div id="scanStatus" style="font-family:var(--font-mono);font-size:0.75rem;color:var(--muted);text-align:center;padding:1rem">Initializing forensic analysis...</div>
  `;

  const messages = ['Extracting font metadata...', 'Checking timestamp integrity...', 'Scanning for copy-paste artifacts...', 'Validating digital signatures...', 'Generating forgery score...'];
  let msgIdx = 0;
  const scanFill = () => document.getElementById('scanFill');
  const scanStatus = () => document.getElementById('scanStatus');

  const interval = setInterval(() => {
    progress += 20;
    if (scanFill()) scanFill().style.width = progress + '%';
    if (scanStatus() && msgIdx < messages.length) scanStatus().textContent = messages[msgIdx++];

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        const color = scenario.flagged ? 'var(--danger)' : 'var(--accent3)';
        results.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem">
            <div>
              <div style="font-family:var(--font-display);font-size:1rem;font-weight:700">${scenario.name}</div>
              <div style="font-size:0.8rem;color:var(--muted)">${scenario.type}</div>
            </div>
            <div style="text-align:right">
              <div style="font-family:var(--font-mono);font-size:0.65rem;color:var(--muted)">FORGERY CONFIDENCE</div>
              <div style="font-family:var(--font-display);font-size:2rem;font-weight:800;color:${color}">${scenario.score}%</div>
              <span class="badge ${scenario.flagged ? 'danger' : 'safe'}">${scenario.flagged ? 'SUSPICIOUS' : 'CLEAN'}</span>
            </div>
          </div>
          <div class="scan-findings">
            ${scenario.findings.map(f => `
              <div class="sf-item ${f.ok ? 'clean' : 'flagged-item'}">
                <span class="sf-icon">${f.icon}</span>
                <span class="sf-label">
                  <strong>${f.label}</strong><br>
                  <span style="font-size:0.75rem;color:var(--muted)">${f.detail}</span>
                </span>
                <span class="sf-result ${f.ok ? 'ok' : 'flag'}">${f.ok ? 'CLEAN' : 'FLAGGED'}</span>
              </div>
            `).join('')}
          </div>
          ${scenario.flagged ? `
            <div style="margin-top:1rem;padding:0.75rem 1rem;background:rgba(255,59,92,0.06);border:1px solid rgba(255,59,92,0.2);border-radius:6px;font-family:var(--font-mono);font-size:0.78rem;color:var(--danger)">
              ⚠ Document routed to: ${scenario.route} — Compliance MAP generated
            </div>
          ` : `
            <div style="margin-top:1rem;padding:0.75rem 1rem;background:rgba(0,255,136,0.04);border:1px solid rgba(0,255,136,0.15);border-radius:6px;font-family:var(--font-mono);font-size:0.78rem;color:var(--accent3)">
              ✓ Document verified — ${scenario.route}
            </div>
          `}
          <div style="margin-top:1rem;text-align:right">
            <button class="btn-primary" onclick="resetDocScan()">Scan Another</button>
          </div>
        `;
      }, 400);
    }
  }, 300);
}

window.resetDocScan = function() {
  const area = document.getElementById('docUploadArea');
  const results = document.getElementById('docResults');
  if (area) area.style.display = 'block';
  if (results) results.style.display = 'none';
};

document.getElementById('simulateScan')?.addEventListener('click', runDocScan);
document.getElementById('docUploadArea')?.addEventListener('click', function(e) {
  if (e.target.id !== 'simulateScan') runDocScan();
});

// Doc history
const DOC_HISTORY = [
  { name: 'Salary_Slip_Feb.pdf', type: 'Income Proof', score: '4.2%', findings: 'No anomalies', status: 'safe' },
  { name: 'BankStatement_Mar2024.pdf', type: 'Bank Statement', score: '87.3%', findings: 'Font mismatch, Timestamp error', status: 'danger' },
  { name: 'LandRecord_Survey.pdf', type: 'Land Record', score: '12.1%', findings: 'No anomalies', status: 'safe' },
  { name: 'ITR_FY2023.pdf', type: 'Tax Return', score: '61.4%', findings: 'Copy-paste artifacts', status: 'warn' },
  { name: 'PassBook_UBI.pdf', type: 'Bank Passbook', score: '8.7%', findings: 'No anomalies', status: 'safe' },
];
const docHistoryBody = document.getElementById('docHistoryBody');
if (docHistoryBody) {
  docHistoryBody.innerHTML = DOC_HISTORY.map(d => `
    <tr>
      <td style="font-family:var(--font-mono);font-size:0.78rem">${d.name}</td>
      <td>${d.type}</td>
      <td style="font-family:var(--font-mono);color:${d.status === 'safe' ? 'var(--accent3)' : d.status === 'danger' ? 'var(--danger)' : 'var(--warn)'}">${d.score}</td>
      <td style="font-size:0.8rem;color:var(--text2)">${d.findings}</td>
      <td><span class="badge ${d.status}">${d.status === 'safe' ? 'CLEAN' : d.status === 'danger' ? 'FLAGGED' : 'REVIEW'}</span></td>
    </tr>
  `).join('');
}

// ---- Compliance MAPs ----
const MAP_DATA = {
  timestamp: {
    type: 'Timestamp Inconsistency',
    severity: 'HIGH',
    sevCls: 'sev-high',
    finding: 'Document timestamp on page 3 shows April 2024 while PDF metadata records creation date as January 2023. Contradiction indicates possible date manipulation.',
    regulation: 'RBI KYC Master Direction §38 — Enhanced Due Diligence',
    actions: [
      'Request original statement directly from issuing bank branch',
      'Freeze high-risk loan processing pending verification',
      'Escalate to Fraud Analysis Unit for further investigation',
      'Trigger Enhanced Due Diligence workflow per RBI directive'
    ],
    route: 'Fraud Investigation Unit'
  },
  font: {
    type: 'Font Mismatch',
    severity: 'HIGH',
    sevCls: 'sev-high',
    finding: 'Mixed font families detected within the same paragraph: Arial 11pt and Calibri 11pt used interchangeably. Suggests copy-paste editing of the original document.',
    regulation: 'RBI KYC Master Direction §25 — Document Verification Standards',
    actions: [
      'Flag document for manual forensic inspection',
      'Request notarized copy from document-issuing institution',
      'Suspend loan disbursement until document authenticity confirmed',
      'Log finding in fraud intelligence database'
    ],
    route: 'KYC Verification Team'
  },
  metadata: {
    type: 'Metadata Tampering',
    severity: 'HIGH',
    sevCls: 'sev-high',
    finding: 'PDF metadata author field has been overwritten. Original software signature absent. Document last modified timestamp does not match declared document date.',
    regulation: 'RBI Fraud Reporting Framework §12 — Document Integrity',
    actions: [
      'Preserve original file for forensic chain of custody',
      'Submit suspicious document to bank forensics team',
      'Block related loan application pending investigation',
      'File STR (Suspicious Transaction Report) per RBI norms'
    ],
    route: 'Compliance & Risk Team'
  },
  behavioral: {
    type: 'Behavioral Anomaly',
    severity: 'MEDIUM',
    sevCls: 'sev-med',
    finding: 'Live session behavioral score dropped to 47.2 from enrolled baseline of 91.3. Keystroke dynamics and mouse velocity patterns diverged significantly from 5-session baseline.',
    regulation: 'RBI Cybersecurity Framework §8 — Continuous Authentication',
    actions: [
      'Immediately initiate step-up authentication challenge',
      'Pause any pending high-value transaction requests',
      'Log anomaly event with timestamp and session ID',
      'Notify account holder via registered mobile if challenge fails'
    ],
    route: 'Real-Time Fraud Monitor'
  },
  takeover: {
    type: 'Account Takeover Attempt',
    severity: 'HIGH',
    sevCls: 'sev-high',
    finding: 'Session behavioral score fell to 22.1. Valid credentials used from geographic location inconsistent with user history. All five behavioral signals below 35% match threshold.',
    regulation: 'RBI Fraud Reporting Framework §6 — Account Takeover Protocol',
    actions: [
      'Terminate active session immediately',
      'Lock account and require full re-verification',
      'Notify account holder via all registered channels',
      'Submit fraud alert to RBI's Central Fraud Registry within 24 hours'
    ],
    route: 'Security Operations Center (SOC)'
  }
};

const mapHistory = [];
function generateMAP() {
  const type = document.getElementById('compFindingType')?.value;
  const data = MAP_DATA[type];
  if (!data) return;
  const out = document.getElementById('mapOutput');
  if (!out) return;

  out.innerHTML = `
    <div class="generated-map">
      <div class="gm-header">
        <span class="gm-type">COMPLIANCE MAP — ${data.type.toUpperCase()}</span>
        <span class="gm-severity ${data.sevCls}">${data.severity}</span>
      </div>
      <div class="gm-finding">${data.finding}</div>
      <div class="gm-reg">${data.regulation}</div>
      <div class="gm-actions">
        ${data.actions.map((a, i) => `
          <div class="gm-action">
            <span class="gm-num">${i+1}</span>
            <span>${a}</span>
          </div>
        `).join('')}
      </div>
      <div class="gm-route">→ Routed to: <strong>${data.route}</strong></div>
    </div>
  `;

  const now = new Date();
  mapHistory.unshift({
    type: data.type,
    time: now.toLocaleTimeString('en-IN', {hour:'2-digit', minute:'2-digit'}),
    desc: data.finding.substring(0, 70) + '...',
    route: data.route,
    sev: data.sevCls
  });
  renderMapList();

  const count = parseInt(document.getElementById('kpiMaps')?.textContent || '0') + 1;
  if (document.getElementById('kpiMaps')) document.getElementById('kpiMaps').textContent = count;
}

function renderMapList() {
  const list = document.getElementById('mapList');
  if (!list) return;
  const allMaps = [...mapHistory, ...INITIAL_MAPS];
  list.innerHTML = allMaps.map(m => `
    <div class="map-list-item">
      <div class="mli-top">
        <span class="mli-type">${m.type}</span>
        <span class="mli-time">${m.time}</span>
      </div>
      <div class="mli-desc">${m.desc}</div>
      <div class="mli-route">→ ${m.route}</div>
    </div>
  `).join('');
}

const INITIAL_MAPS = [
  { type: 'Timestamp Inconsistency', time: '10:19', desc: 'Bank statement date mismatch detected in uploaded document...', route: 'Fraud Investigation Unit' },
  { type: 'Account Takeover Attempt', time: '10:11', desc: 'Session behavioral score 22.1 — all signals below threshold...', route: 'Security Operations Center' },
  { type: 'Font Mismatch', time: '09:38', desc: 'Mixed font families in loan application income proof...', route: 'KYC Verification Team' },
  { type: 'Behavioral Anomaly', time: '08:55', desc: 'Step-up auth triggered — score dropped from 91 to 47...', route: 'Real-Time Fraud Monitor' },
];
document.getElementById('generateMAP')?.addEventListener('click', generateMAP);
renderMapList();

// ---- Sessions Panel ----
const SESSIONS = [
  { id: 'USR-8821', score: 94.2, status: 'safe', bars: { Keystroke: 91, Mouse: 88, Touch: 95, Scroll: 89 }, location: 'Chennai, TN', ip: '103.21.x.x' },
  { id: 'USR-3341', score: 58.4, status: 'warn', bars: { Keystroke: 52, Mouse: 61, Touch: 57, Scroll: 64 }, location: 'Mumbai, MH', ip: '49.36.x.x' },
  { id: 'USR-7712', score: 22.1, status: 'danger', bars: { Keystroke: 18, Mouse: 25, Touch: 20, Scroll: 27 }, location: 'Unknown', ip: '185.x.x.x' },
  { id: 'USR-5590', score: 91.8, status: 'safe', bars: { Keystroke: 94, Mouse: 89, Touch: 92, Scroll: 88 }, location: 'Bangalore, KA', ip: '117.55.x.x' },
  { id: 'USR-9982', score: 87.3, status: 'safe', bars: { Keystroke: 88, Mouse: 85, Touch: 91, Scroll: 83 }, location: 'Delhi, DL', ip: '122.160.x.x' },
  { id: 'USR-2271', score: 61.2, status: 'warn', bars: { Keystroke: 58, Mouse: 65, Touch: 60, Scroll: 63 }, location: 'Hyderabad, TS', ip: '103.77.x.x' },
  { id: 'USR-6644', score: 96.1, status: 'safe', bars: { Keystroke: 97, Mouse: 95, Touch: 98, Scroll: 94 }, location: 'Pune, MH', ip: '59.184.x.x' },
  { id: 'USR-1190', score: 38.7, status: 'warn', bars: { Keystroke: 35, Mouse: 42, Touch: 38, Scroll: 41 }, location: 'Kolkata, WB', ip: '14.139.x.x' },
];

function renderSessions() {
  const grid = document.getElementById('sessionsGrid');
  if (!grid) return;
  grid.innerHTML = SESSIONS.map(s => {
    const barColor = s.status === 'safe' ? 'var(--accent3)' : s.status === 'warn' ? 'var(--warn)' : 'var(--danger)';
    const actionBtn = s.status === 'safe' ? `<button class="sc-action-btn btn-ok">Monitoring</button>` :
      s.status === 'warn' ? `<button class="sc-action-btn btn-investigate">Investigate</button>` :
      `<button class="sc-action-btn btn-block">BLOCKED</button>`;
    return `
      <div class="session-card ${s.status === 'safe' ? '' : s.status}">
        <div class="sc-header">
          <div>
            <div class="sc-id">${s.id}</div>
            <div style="font-size:0.72rem;color:var(--muted)">${s.location}</div>
          </div>
          <div class="sc-score-wrap">
            <div class="sc-score ${s.status}">${s.score}</div>
            <div style="font-family:var(--font-mono);font-size:0.6rem;color:var(--muted)">TRUST SCORE</div>
          </div>
        </div>
        <div class="sc-mini-bars">
          ${Object.entries(s.bars).map(([k, v]) => `
            <div class="sc-bar">
              <span class="sc-bar-label">${k}</span>
              <div class="sc-bar-track"><div class="sc-bar-fill" style="width:${v}%;background:${barColor}"></div></div>
              <span style="font-family:var(--font-mono);font-size:0.65rem;color:var(--muted);width:28px;text-align:right">${v}%</span>
            </div>
          `).join('')}
        </div>
        <div class="sc-footer">
          <span class="sc-location">${s.ip}</span>
          ${actionBtn}
        </div>
      </div>
    `;
  }).join('');
}
renderSessions();

// ---- Alert counter update ----
let alertCount = 3;
setInterval(() => {
  if (Math.random() < 0.15) {
    alertCount++;
    const el = document.getElementById('alertCount');
    if (el) el.textContent = alertCount;
  }
}, 8000);

// ---- Live KPI ticks ----
setInterval(() => {
  const sess = document.getElementById('kpiSessions');
  if (sess) {
    const v = parseInt(sess.textContent) + (Math.random() < 0.4 ? 1 : 0);
    sess.textContent = v;
  }
  const trust = document.getElementById('kpiTrust');
  if (trust) {
    let v = parseFloat(trust.textContent);
    v += (Math.random() - 0.5) * 0.4;
    v = Math.max(88, Math.min(97, v));
    trust.textContent = v.toFixed(1);
  }
}, 3000);
