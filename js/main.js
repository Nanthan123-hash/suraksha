/* ============================
   BehaviorShield — Main JS
   ============================ */

// ---- Particle Canvas ----
(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], animId;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.r = Math.random() * 1.5 + 0.5;
      this.alpha = Math.random() * 0.4 + 0.1;
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${this.alpha})`;
      ctx.fill();
    }
  }

  function init() {
    resize();
    particles = Array.from({ length: 80 }, () => new Particle());
    animate();
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    // Draw lines between close particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,212,255,${0.06 * (1 - dist/100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    animId = requestAnimationFrame(animate);
  }

  window.addEventListener('resize', () => { resize(); });
  init();
})();

// ---- Hero Score Animation ----
(function heroScore() {
  const el = document.getElementById('heroScore');
  if (!el) return;
  let base = 94.7;
  setInterval(() => {
    base += (Math.random() - 0.5) * 0.8;
    base = Math.max(88, Math.min(99, base));
    el.textContent = base.toFixed(1);
  }, 1800);
})();

// ---- Behavior Signal Canvas ----
(function behaviorSignal() {
  const el = document.getElementById('behaviorSignal');
  if (!el) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 200 140');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  el.parentElement.appendChild(svg);
  el.remove();

  let points = Array.from({length: 30}, (_, i) => ({ x: i * 7, y: 70 + (Math.random()-0.5)*30 }));

  function drawLine(pts, color, opacity) {
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for(let i = 1; i < pts.length; i++) {
      const mx = (pts[i-1].x + pts[i].x) / 2;
      d += ` C ${mx} ${pts[i-1].y}, ${mx} ${pts[i].y}, ${pts[i].x} ${pts[i].y}`;
    }
    path.setAttribute('d', d);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', color);
    path.setAttribute('stroke-width', '1.5');
    path.setAttribute('opacity', opacity);
    return path;
  }

  function update() {
    svg.innerHTML = '';
    // grid lines
    for(let y = 20; y <= 120; y += 20) {
      const line = document.createElementNS('http://www.w3.org/2000/svg','line');
      line.setAttribute('x1','0'); line.setAttribute('y1', y);
      line.setAttribute('x2','200'); line.setAttribute('y2', y);
      line.setAttribute('stroke','rgba(30,45,69,1)'); line.setAttribute('stroke-width','1');
      svg.appendChild(line);
    }
    points.shift();
    points.push({ x: 200, y: 70 + (Math.random()-0.5)*35 });
    points = points.map((p, i) => ({...p, x: i * 7}));
    svg.appendChild(drawLine(points, '#00d4ff', '0.8'));
    // baseline
    const base = document.createElementNS('http://www.w3.org/2000/svg','line');
    base.setAttribute('x1','0'); base.setAttribute('y1','70');
    base.setAttribute('x2','200'); base.setAttribute('y2','70');
    base.setAttribute('stroke','rgba(0,212,255,0.2)'); base.setAttribute('stroke-width','1'); base.setAttribute('stroke-dasharray','4,4');
    svg.appendChild(base);
  }

  setInterval(update, 400);
  update();
})();

// ---- Navbar scroll effect ----
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) nav.style.background = window.scrollY > 50 ? 'rgba(5,8,16,0.98)' : 'rgba(5,8,16,0.85)';
});

// ---- Hamburger ----
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
  });
}

// ---- Architecture Tabs ----
document.querySelectorAll('.arch-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.arch-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.arch-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    const panel = document.getElementById('tab-' + tab.dataset.tab);
    if (panel) panel.classList.add('active');
  });
});

// ---- Demo Scenarios ----
const scenarios = {
  genuine: {
    title: 'Scenario 1 — Genuine User',
    icon: '✅',
    statusClass: 'safe',
    status: 'SECURE — Access Allowed',
    score: 94.2,
    description: 'User logs in normally. Behavioral signature matches enrolled baseline across all dimensions. Trust score remains above threshold throughout the session.',
    steps: [
      { label: 'Keystroke Dynamics', value: 91, ok: true },
      { label: 'Mouse Velocity', value: 88, ok: true },
      { label: 'Touch Pressure', value: 95, ok: true },
      { label: 'Scroll Pattern', value: 89, ok: true },
    ],
    outcome: 'Decision: <strong style="color:var(--accent3)">ALLOW</strong> — Session continues normally',
    dp: 'DP Score transmitted: 0.812 (ε=0.5 noise applied)'
  },
  attacker: {
    title: 'Scenario 2 — Stolen Credentials',
    icon: '⚠️',
    statusClass: 'danger',
    status: 'ANOMALY DETECTED — Session Challenged',
    score: 31.4,
    description: 'An attacker uses stolen OTP and password to log in. The behavioral pattern immediately diverges from the enrolled baseline — different typing rhythm, mouse movement patterns, and session dynamics.',
    steps: [
      { label: 'Keystroke Dynamics', value: 28, ok: false },
      { label: 'Mouse Velocity', value: 41, ok: false },
      { label: 'Touch Pressure', value: 23, ok: false },
      { label: 'Scroll Pattern', value: 38, ok: false },
    ],
    outcome: 'Decision: <strong style="color:var(--danger)">BLOCK + ALERT</strong> — Session terminated, fraud team notified',
    dp: 'DP Score transmitted: 0.129 — Far below 0.6 threshold, automatic block triggered'
  },
  document: {
    title: 'Scenario 3 — Forged Loan Document',
    icon: '🚨',
    statusClass: 'danger',
    status: 'DOCUMENT FORGERY DETECTED',
    score: null,
    description: 'User uploads a bank statement as part of a loan application. PyMuPDF forensic scan detects font inconsistencies on page 3 and a timestamp that contradicts the document metadata.',
    findings: [
      { label: 'Font Consistency', ok: false, detail: 'Mixed fonts: Arial + Calibri in same paragraph' },
      { label: 'Timestamp Validity', ok: false, detail: 'Statement date: Apr 2024, Metadata: Jan 2023' },
      { label: 'Copy-Paste Artifacts', ok: false, detail: 'Character spacing anomalies detected' },
      { label: 'Metadata Integrity', ok: true, detail: 'PDF metadata intact' },
      { label: 'OCR Consistency', ok: true, detail: 'Text layer consistent with visible text' },
    ],
    outcome: 'Forgery Score: <strong style="color:var(--danger)">87.3% confidence</strong> — Routed to Fraud Investigation Unit',
    map: 'MAP Generated: RBI KYC Master Direction §38 — 4 action points, Escalation triggered'
  }
};

function renderScenario(key) {
  const s = scenarios[key];
  const el = document.getElementById('scenarioDisplay');
  if (!el) return;

  let html = `
    <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem">
      <span style="font-size:2rem">${s.icon}</span>
      <div>
        <div style="font-family:var(--font-display);font-weight:700;font-size:1.1rem;margin-bottom:0.25rem">${s.title}</div>
        <span class="badge ${s.statusClass === 'safe' ? 'safe' : 'danger'}">${s.status}</span>
      </div>
      ${s.score !== null ? `<div style="margin-left:auto;text-align:right">
        <div style="font-family:var(--font-mono);font-size:0.65rem;color:var(--muted)">TRUST SCORE</div>
        <div style="font-family:var(--font-display);font-size:2.2rem;font-weight:800;color:${s.score > 60 ? 'var(--accent3)' : 'var(--danger)'}">${s.score}</div>
      </div>` : ''}
    </div>
    <p style="color:var(--text2);font-size:0.9rem;margin-bottom:1.5rem;line-height:1.65">${s.description}</p>
  `;

  if (s.steps) {
    html += `<div style="display:flex;flex-direction:column;gap:0.6rem;margin-bottom:1.25rem">`;
    s.steps.forEach(step => {
      const color = step.ok ? 'var(--accent3)' : 'var(--danger)';
      html += `
        <div style="display:flex;align-items:center;gap:1rem">
          <span style="width:160px;font-size:0.83rem;color:var(--text2)">${step.label}</span>
          <div style="flex:1;height:5px;background:var(--border);border-radius:3px;overflow:hidden">
            <div style="height:100%;width:${step.value}%;background:${color};border-radius:3px;transition:width 0.8s"></div>
          </div>
          <span style="font-family:var(--font-mono);font-size:0.72rem;width:36px;color:${color}">${step.value}%</span>
        </div>
      `;
    });
    html += `</div>`;
  }

  if (s.findings) {
    html += `<div style="display:flex;flex-direction:column;gap:0.5rem;margin-bottom:1.25rem">`;
    s.findings.forEach(f => {
      html += `
        <div style="display:flex;align-items:flex-start;gap:0.75rem;padding:0.6rem 0.8rem;border-radius:5px;border:1px solid var(--border);background:${f.ok ? 'rgba(0,255,136,0.03)' : 'rgba(255,59,92,0.04)'}">
          <span style="color:${f.ok ? 'var(--accent3)' : 'var(--danger)'};font-size:0.9rem">${f.ok ? '✓' : '✗'}</span>
          <div>
            <div style="font-size:0.83rem;font-weight:600;color:var(--text)">${f.label}</div>
            <div style="font-size:0.78rem;color:var(--text2);margin-top:0.1rem">${f.detail}</div>
          </div>
        </div>
      `;
    });
    html += `</div>`;
    if (s.map) html += `<div style="background:rgba(0,212,255,0.05);border:1px solid rgba(0,212,255,0.2);border-radius:5px;padding:0.6rem 1rem;font-family:var(--font-mono);font-size:0.75rem;color:var(--accent);margin-bottom:0.75rem">${s.map}</div>`;
  }

  html += `<div style="padding:0.75rem 1rem;background:var(--bg3);border-radius:5px;font-size:0.85rem;color:var(--text2)">${s.outcome}</div>`;
  if (s.dp) html += `<div style="margin-top:0.5rem;padding:0.6rem 0.8rem;font-family:var(--font-mono);font-size:0.72rem;color:var(--muted);border-left:2px solid var(--border2)">${s.dp}</div>`;

  el.innerHTML = html;
}

document.querySelectorAll('.stab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.stab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    renderScenario(tab.dataset.scenario);
  });
});
renderScenario('genuine');

// ---- Scroll Animations ----
function animateOnScroll() {
  const els = document.querySelectorAll('.problem-card, .feat, .layer-card, .hw-card, .rev-item, .stack-item, .rm-item');
  els.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight - 60) {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }
  });
}

// Init hidden
document.querySelectorAll('.problem-card, .feat, .layer-card, .hw-card, .rev-item, .stack-item, .rm-item').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
});

window.addEventListener('scroll', animateOnScroll);
setTimeout(animateOnScroll, 100);
