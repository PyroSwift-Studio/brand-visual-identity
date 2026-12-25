/* ==========================================================================
   PyroSwift Studio UI/UX Design Book v4: Deterministic Apparatus Runtime
   Zero network requests | Exact WCAG 2.2 sRGB math | Accessible keyboard UX
   ========================================================================== */
(function () {
  'use strict';

  const TOKENS = window.PYRO_V4_DATA || {};

  /* ---------- Exact WCAG 2.2 sRGB Luminance & Contrast Ratio ---------- */
  function hexToRgb(hex) {
    const clean = hex.replace('#', '').trim();
    const n = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function relLuminance(hex) {
    const [r, g, b] = hexToRgb(hex).map(v => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(hexA, hexB) {
    const l1 = relLuminance(hexA);
    const l2 = relLuminance(hexB);
    const light = Math.max(l1, l2);
    const dark = Math.min(l1, l2);
    return (light + 0.05) / (dark + 0.05);
  }

  function fmtRatio(r) {
    return r.toFixed(2) + ':1';
  }

  /* ---------- 1. Header Controls: Polarity Override, Motion & Drawer ---------- */
  const htmlEl = document.documentElement;
  const polButtons = Array.from(document.querySelectorAll('[data-set-polarity]'));
  const motionBtn = document.getElementById('toggle-reduced-motion');
  const spread9MotionBtn = document.getElementById('s9-reduced-motion-btn');
  const drawerBtn = document.getElementById('toggle-drawer');
  const drawer = document.getElementById('chapter-drawer');
  const headerAnnounce = document.getElementById('header-announce');

  function setPolarity(mode) {
    if (mode === 'authored') {
      htmlEl.removeAttribute('data-force-polarity');
    } else {
      htmlEl.setAttribute('data-force-polarity', mode);
    }
    polButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setPolarity === mode));
    });
    if (headerAnnounce) {
      headerAnnounce.textContent = mode === 'authored'
        ? 'Restored per-spread authored polarity rhythm.'
        : 'All spreads forced to ' + mode + ' polarity.';
    }
  }

  polButtons.forEach(btn => {
    btn.addEventListener('click', () => setPolarity(btn.dataset.setPolarity));
  });

  function setReducedMotion(enabled) {
    htmlEl.setAttribute('data-reduced-motion', String(enabled));
    [motionBtn, spread9MotionBtn].forEach(b => {
      if (b) b.setAttribute('aria-pressed', String(enabled));
    });
    const status = document.getElementById('s9-motion-status');
    if (status) {
      status.textContent = enabled
        ? 'Reduced motion active: all durations clamped to 0.01ms.'
        : 'Standard Motion 2 active: user-triggered transitions only (180ms / 360ms / 620ms).';
    }
  }

  if (motionBtn) {
    motionBtn.addEventListener('click', () => {
      setReducedMotion(htmlEl.getAttribute('data-reduced-motion') !== 'true');
    });
  }
  if (spread9MotionBtn) {
    spread9MotionBtn.addEventListener('click', () => {
      setReducedMotion(htmlEl.getAttribute('data-reduced-motion') !== 'true');
    });
  }

  function closeDrawer(restoreFocus) {
    if (!drawer || !drawerBtn) return;
    drawer.hidden = true;
    drawerBtn.setAttribute('aria-expanded', 'false');
    if (restoreFocus) drawerBtn.focus();
  }

  if (drawerBtn && drawer) {
    drawerBtn.addEventListener('click', () => {
      const opening = drawer.hidden;
      drawer.hidden = !opening;
      drawerBtn.setAttribute('aria-expanded', String(opening));
    });
    drawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => closeDrawer(false));
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !drawer.hidden) {
        closeDrawer(true);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
      if (/^[0-9]$/.test(e.key)) {
        const num = e.key === '0' ? '10' : '0' + e.key;
        const target = document.getElementById('spread-' + num);
        if (target) {
          target.scrollIntoView({ behavior: htmlEl.getAttribute('data-reduced-motion') === 'true' ? 'auto' : 'smooth', block: 'start' });
          if (headerAnnounce) headerAnnounce.textContent = 'Jumped to Spread ' + num + '.';
        }
      }
    });
  }

  /* ---------- 2. Spread 02: Dual-Temperature Proportion & Causal Simulator ---------- */
  const emberSlider = document.getElementById('sim-ember-slider');
  const cobaltSlider = document.getElementById('sim-cobalt-slider');
  const simContextBtns = Array.from(document.querySelectorAll('[data-sim-context]'));
  const SIM_CONTEXTS = {
    design: {
      label: 'Design Alabaster',
      canvas: '#F7F6F4',
      elevated: '#FFFFFF',
      ink: '#0F0F13',
      emberText: '#B8320E',
      cobaltText: '#163EAA',
      border: '#8A8479',
      lead: 'Ember leads everyday navigation; Cobalt marks precision calibration notes.'
    },
    tech: {
      label: 'Tech Obsidian',
      canvas: '#111317',
      elevated: '#1A1D24',
      ink: '#F7F6F4',
      emberText: '#FF5E2B',
      cobaltText: '#9BC5FF',
      border: '#6D7688',
      lead: 'Cobalt carries measured telemetry; Ember marks one verified operator action.'
    },
    gaming: {
      label: 'Gaming Deep Void',
      canvas: '#08090C',
      elevated: '#13161E',
      ink: '#F7F6F4',
      emberText: '#FF5E2B',
      cobaltText: '#9BC5FF',
      border: '#6D7688',
      lead: 'Ember guides player route; Cobalt marks contained world anomalies.'
    }
  };
  let activeSimContext = 'tech';

  function renderDualSim() {
    if (!emberSlider || !cobaltSlider) return;
    const ePct = parseFloat(emberSlider.value);
    const cPct = parseFloat(cobaltSlider.value);
    const totalThermal = +(ePct + cPct).toFixed(1);
    const structPct = 15.0;
    const neutralPct = +(100 - structPct - totalThermal).toFixed(1);

    document.getElementById('sim-ember-val').textContent = ePct.toFixed(1) + '%';
    document.getElementById('sim-cobalt-val').textContent = cPct.toFixed(1) + '%';
    document.getElementById('prop-neutral').style.width = Math.max(0, neutralPct) + '%';
    document.getElementById('prop-structure').style.width = structPct + '%';
    document.getElementById('prop-ember').style.width = ePct + '%';
    document.getElementById('prop-cobalt').style.width = cPct + '%';

    document.getElementById('legend-neutral').textContent = 'Neutral ' + neutralPct.toFixed(1) + '%';
    document.getElementById('legend-thermal').textContent = 'Combined Thermal ' + totalThermal.toFixed(1) + '% (cap 5.0%)';

    const gateEl = document.getElementById('sim-gate-verdict');
    const ruleEl = document.getElementById('sim-rule-note');
    const ctx = SIM_CONTEXTS[activeSimContext];
    const emberRatio = contrastRatio(ctx.emberText, ctx.canvas);
    const cobaltRatio = contrastRatio(ctx.cobaltText, ctx.canvas);
    const borderRatio = contrastRatio(ctx.border, ctx.elevated);

    if (totalThermal > 5.0) {
      gateEl.className = 'status-tag status-err';
      gateEl.textContent = '[!] PROPORTION BREACH (' + totalThermal.toFixed(1) + '% > 5.0%)';
      ruleEl.textContent = 'Thermal saturation exceeds the 5.0% production cap. Reduce Ember or Cobalt area so neutral architectural surfaces hold at least 80%.';
    } else if (ePct > 0 && cPct > 0 && Math.round(Math.abs(ePct - cPct) * 10) <= 4 && totalThermal >= 3.0) {
      gateEl.className = 'status-tag status-warn';
      gateEl.textContent = '[!] COMPETING THERMAL LEAD';
      ruleEl.textContent = 'Equal Ember and Cobalt weight splits visual priority. Let one temperature lead and keep the other subordinate to a distinct causal role.';
    } else {
      gateEl.className = 'status-tag status-ok';
      gateEl.textContent = '[OK] WITHIN 80 / 15 / <=5% GATE';
      ruleEl.textContent = ctx.lead;
    }

    const preview = document.getElementById('sim-preview-surface');
    if (preview) {
      preview.style.background = ctx.canvas;
      preview.style.color = ctx.ink;
      preview.style.borderColor = ctx.border;
      document.getElementById('sim-wcag-readout').textContent =
        ctx.label + ' | Ember ' + fmtRatio(emberRatio) + ' | Cobalt ' + fmtRatio(cobaltRatio) + ' | Border ' + fmtRatio(borderRatio);
    }
  }

  simContextBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeSimContext = btn.dataset.simContext;
      simContextBtns.forEach(b => b.setAttribute('aria-selected', String(b === btn)));
      renderDualSim();
    });
  });
  if (emberSlider) emberSlider.addEventListener('input', renderDualSim);
  if (cobaltSlider) cobaltSlider.addEventListener('input', renderDualSim);
  const simResetBtn = document.getElementById('sim-reset-btn');
  if (simResetBtn && emberSlider && cobaltSlider) {
    simResetBtn.addEventListener('click', () => {
      emberSlider.value = '1.4';
      cobaltSlider.value = '2.6';
      renderDualSim();
    });
  }
  renderDualSim();

  /* ---------- 3. Spread 03: Synchronized Token Crosswalk Inspector ---------- */
  const CROSSWALK = {
    'surface.canvas': {
      css: '--ps-surface-canvas',
      role: 'Primary background ground (>=80% layout area)',
      target: 'canvas',
      modes: {
        alabaster: { hex: '#F7F6F4', against: '#0F0F13', label: 'vs primary ink' },
        obsidian: { hex: '#111317', against: '#F7F6F4', label: 'vs primary ink' },
        void: { hex: '#08090C', against: '#F7F6F4', label: 'vs primary ink' }
      }
    },
    'surface.elevated': {
      css: '--ps-surface-elevated',
      role: 'Inspector panel or instrument tray (2px radius)',
      target: 'elevated',
      modes: {
        alabaster: { hex: '#FFFFFF', against: '#0F0F13', label: 'vs primary ink' },
        obsidian: { hex: '#1A1D24', against: '#F7F6F4', label: 'vs primary ink' },
        void: { hex: '#13161E', against: '#F7F6F4', label: 'vs primary ink' }
      }
    },
    'text.primary': {
      css: '--ps-text-primary',
      role: 'Headlines, body copy, primary labels',
      target: 'text-primary',
      modes: {
        alabaster: { hex: '#0F0F13', against: '#F7F6F4', label: 'on canvas' },
        obsidian: { hex: '#F7F6F4', against: '#111317', label: 'on canvas' },
        void: { hex: '#F7F6F4', against: '#08090C', label: 'on canvas' }
      }
    },
    'text.secondary': {
      css: '--ps-text-secondary',
      role: 'Captions, metadata, muted table headers',
      target: 'text-secondary',
      modes: {
        alabaster: { hex: '#4A4E57', against: '#F7F6F4', label: 'on canvas' },
        obsidian: { hex: '#BAC2D0', against: '#111317', label: 'on canvas' },
        void: { hex: '#BAC2D0', against: '#08090C', label: 'on canvas' }
      }
    },
    'border.control': {
      css: '--ps-border-control',
      role: 'Interactive control boundary (>=3.0:1 WCAG 1.4.11)',
      target: 'border-control',
      modes: {
        alabaster: { hex: '#8A8479', against: '#F7F6F4', label: 'on canvas' },
        obsidian: { hex: '#6D7688', against: '#1A1D24', label: 'on elevated' },
        void: { hex: '#6D7688', against: '#13161E', label: 'on elevated' }
      }
    },
    'signal.ember': {
      css: '--ps-signal-ember',
      role: 'Human actuation, primary CTA, keyboard focus',
      target: 'signal-ember',
      modes: {
        alabaster: { hex: '#B8320E', against: '#F7F6F4', label: 'light text/CTA' },
        obsidian: { hex: '#FF5E2B', against: '#08090C', label: 'CTA w/ void ink' },
        void: { hex: '#FF5E2B', against: '#08090C', label: 'CTA w/ void ink' }
      }
    },
    'signal.cobalt': {
      css: '--ps-signal-cobalt',
      role: 'Measured telemetry, calibration seam, verified fact',
      target: 'signal-cobalt',
      modes: {
        alabaster: { hex: '#163EAA', against: '#F7F6F4', label: 'on canvas' },
        obsidian: { hex: '#9BC5FF', against: '#111317', label: 'on canvas' },
        void: { hex: '#9BC5FF', against: '#08090C', label: 'on canvas' }
      }
    }
  };

  let activeTokenKey = 'signal.cobalt';
  const tokenBtns = Array.from(document.querySelectorAll('[data-token-key]'));
  const copyTokenBtn = document.getElementById('copy-token-btn');
  const copyTokenStatus = document.getElementById('copy-token-status');

  function renderCrosswalk(key) {
    activeTokenKey = key;
    const entry = CROSSWALK[key];
    if (!entry) return;
    tokenBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tokenKey === key)));

    document.querySelectorAll('[data-tri-role]').forEach(el => {
      el.classList.remove('tri-token-highlight', 'tri-token-highlight-cobalt');
      if (el.dataset.triRole === entry.target) {
        el.classList.add(key === 'signal.cobalt' ? 'tri-token-highlight-cobalt' : 'tri-token-highlight');
      }
    });

    const tbody = document.getElementById('crosswalk-tbody');
    if (tbody) {
      tbody.innerHTML = ['alabaster', 'obsidian', 'void'].map(m => {
        const d = entry.modes[m];
        const ratio = contrastRatio(d.hex, d.against);
        const minReq = key === 'border.control' ? 3.0 : 4.5;
        const pass = ratio >= minReq ? 'PASS' : 'FAIL';
        const modeTitle = m === 'alabaster' ? '01 Alabaster' : m === 'obsidian' ? '02 Obsidian' : '03 Deep Void';
        return '<tr>' +
          '<td>' + modeTitle + '</td>' +
          '<td><span class="swatch-sq" style="background:' + d.hex + '"></span>' + d.hex + '</td>' +
          '<td>' + fmtRatio(ratio) + ' (' + d.label + ')</td>' +
          '<td><strong>' + pass + '</strong></td>' +
          '</tr>';
      }).join('');
    }
    const desc = document.getElementById('crosswalk-role-desc');
    if (desc) desc.textContent = entry.css + ' : ' + entry.role;
  }

  tokenBtns.forEach(btn => {
    btn.addEventListener('click', () => renderCrosswalk(btn.dataset.tokenKey));
  });
  if (copyTokenBtn) {
    copyTokenBtn.addEventListener('click', () => {
      const entry = CROSSWALK[activeTokenKey];
      const text = 'var(' + entry.css + ') /* ' + entry.modes.alabaster.hex + ' / ' + entry.modes.obsidian.hex + ' / ' + entry.modes.void.hex + ' */';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      if (copyTokenStatus) {
        copyTokenStatus.textContent = 'Copied: ' + text;
      }
    });
  }
  renderCrosswalk('signal.cobalt');

  /* ---------- 4. Spread 04: Optical-Floor Pixel Magnifier & Register Switcher ---------- */
  const optSlider = document.getElementById('optical-size-slider');
  const optRegBtns = Array.from(document.querySelectorAll('[data-mark-register]'));
  let markRegister = 'ember';

  function renderOpticalLoupe() {
    if (!optSlider || !TOKENS.svgs) return;
    const px = parseInt(optSlider.value, 10);
    const isMicro = px < 32;
    const isBelowFloor = px < 16;

    const svgKey = markRegister === 'ember'
      ? (isMicro ? 'emberMicroLight' : 'emberMasterLight')
      : (isMicro ? 'cobaltMicroLight' : 'cobaltMasterLight');
    const darkSvgKey = markRegister === 'ember'
      ? (isMicro ? 'emberMicroDark' : 'emberMasterDark')
      : (isMicro ? 'cobaltMicroDark' : 'cobaltMasterDark');

    const actualWrap = document.getElementById('optical-actual-wrap');
    const loupeWrap = document.getElementById('optical-loupe-wrap');
    const sizeReadout = document.getElementById('optical-size-readout');
    const verdict = document.getElementById('optical-verdict');

    if (actualWrap) {
      actualWrap.innerHTML = TOKENS.svgs[svgKey] || '';
      const svg = actualWrap.querySelector('svg');
      if (svg) { svg.style.width = px + 'px'; svg.style.height = px + 'px'; }
    }
    if (loupeWrap) {
      loupeWrap.innerHTML = TOKENS.svgs[darkSvgKey] || '';
      const svg = loupeWrap.querySelector('svg');
      const mag = Math.min(144, Math.max(48, px * 2));
      if (svg) { svg.style.width = mag + 'px'; svg.style.height = mag + 'px'; }
    }
    if (sizeReadout) sizeReadout.textContent = px + 'px';
    if (verdict) {
      if (isBelowFloor) {
        verdict.className = 'status-tag status-err';
        verdict.textContent = '[X] BELOW 16px OPTICAL FLOOR (DO NOT RENDER)';
      } else if (isMicro) {
        verdict.className = 'status-tag status-cobalt';
        verdict.textContent = '[6-PLANE MICRO CUT] Active for 16px to 31px';
      } else {
        verdict.className = 'status-tag status-ok';
        verdict.textContent = '[18-FACET MASTER CUT] Active at 32px and above';
      }
    }
  }

  optRegBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      markRegister = btn.dataset.markRegister;
      optRegBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      renderOpticalLoupe();
    });
  });
  if (optSlider) optSlider.addEventListener('input', renderOpticalLoupe);
  renderOpticalLoupe();

  /* ---------- 5. Spread 05: Typography Measure, Grid & Radius Workbench ---------- */
  const measureSlider = document.getElementById('measure-slider');
  const gridToggleBtn = document.getElementById('toggle-8px-grid');
  const tnumToggleBtn = document.getElementById('toggle-tnum');
  const radiusBtns = Array.from(document.querySelectorAll('[data-radius-pick]'));

  function updateMeasure() {
    if (!measureSlider) return;
    const w = parseInt(measureSlider.value, 10);
    const frame = document.getElementById('measure-frame');
    const readout = document.getElementById('measure-readout');
    const approxCh = Math.round(w / 8.2);
    if (frame) frame.style.maxWidth = w + 'px';
    if (readout) {
      const band = approxCh >= 58 && approxCh <= 70 ? 'Optimal editorial measure' : (approxCh < 58 ? 'Compact column' : 'Wide line (consider splitting)');
      readout.textContent = w + 'px (~' + approxCh + 'ch) | ' + band;
    }
  }

  if (measureSlider) measureSlider.addEventListener('input', updateMeasure);
  updateMeasure();

  if (gridToggleBtn) {
    gridToggleBtn.addEventListener('click', () => {
      const box = document.getElementById('type-specimen-box');
      const next = !box.classList.contains('show-grid');
      box.classList.toggle('show-grid', next);
      gridToggleBtn.setAttribute('aria-pressed', String(next));
    });
  }

  if (tnumToggleBtn) {
    tnumToggleBtn.addEventListener('click', () => {
      const demo = document.getElementById('tnum-demo');
      const nextProp = !demo.classList.contains('prop-nums');
      demo.classList.toggle('prop-nums', nextProp);
      tnumToggleBtn.setAttribute('aria-pressed', String(!nextProp));
      tnumToggleBtn.textContent = nextProp ? 'Switch back to Tabular Mono' : 'Tabular Numerals: ON';
    });
  }

  radiusBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      radiusBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      const out = document.getElementById('radius-live-note');
      if (out) out.textContent = btn.dataset.radiusNote || '';
    });
  });

  /* ---------- 6. Spread 06: Playable System Relief ("Nuke" Deterministic Model) ---------- */
  const RELIEF_FIXTURES = {
    nominal: {
      summary: 'All three worker strata operating inside target latency. No intervention needed.',
      actionLabel: 'No action required',
      actionEnabled: false,
      rows: [
        { id: 'q-render', name: 'Frame compositor', pid: '2841', load: '14%', wait: '1.8 ms', state: 'Measured', tone: 'cobalt' },
        { id: 'q-audio', name: 'Audio graph', pid: '2110', load: '9%', wait: '0.9 ms', state: 'Measured', tone: 'cobalt' },
        { id: 'q-index', name: 'Asset indexer', pid: '4812', load: '18%', wait: '2.4 ms', state: 'Measured', tone: 'cobalt' }
      ],
      gap: false,
      bars: [18, 12, 22]
    },
    contention: {
      summary: 'PID 4812 (Asset indexer) holds the I/O lock, queuing 3 shader compilation workers.',
      actionLabel: 'Pause background indexer (PID 4812)',
      actionEnabled: true,
      rows: [
        { id: 'q-render', name: 'Frame compositor', pid: '2841', load: '64%', wait: '28.4 ms', state: 'Waiting on lock', tone: 'cobalt' },
        { id: 'q-audio', name: 'Audio graph', pid: '2110', load: '11%', wait: '1.1 ms', state: 'Measured', tone: 'cobalt' },
        { id: 'q-index', name: 'Asset indexer', pid: '4812', load: '89%', wait: '46.2 ms', state: 'Contention bottleneck', tone: 'ember' }
      ],
      gap: false,
      bars: [64, 15, 89]
    },
    drop: {
      summary: 'Telemetry window 14:02:10 to 14:02:18 lost collector heartbeat. Values are unknown, not zero.',
      actionLabel: 'Re-open collector channel',
      actionEnabled: false,
      rows: [
        { id: 'q-render', name: 'Frame compositor', pid: '2841', load: 'Unknown', wait: 'Gap 8.0 s', state: 'Missing sample', tone: 'unknown' },
        { id: 'q-audio', name: 'Audio graph', pid: '2110', load: 'Unknown', wait: 'Gap 8.0 s', state: 'Missing sample', tone: 'unknown' },
        { id: 'q-index', name: 'Asset indexer', pid: '4812', load: 'Unknown', wait: 'Gap 8.0 s', state: 'Missing sample', tone: 'unknown' }
      ],
      gap: true,
      bars: [0, 0, 0]
    }
  };

  let activeReliefKey = 'contention';
  let selectedStratumIdx = 2;
  let indexerPaused = false;
  const reliefFixtureBtns = Array.from(document.querySelectorAll('[data-relief-fixture]'));
  const reliefMonoBtn = document.getElementById('toggle-relief-mono');
  const reliefActionBtn = document.getElementById('relief-action-btn');
  const reliefConfirmBox = document.getElementById('relief-confirm-box');

  function renderRelief() {
    const base = RELIEF_FIXTURES[activeReliefKey];
    const rows = base.rows.map((r, idx) => {
      if (activeReliefKey === 'contention' && indexerPaused && idx === 2) {
        return { ...r, load: '0%', wait: '0.0 ms', state: 'Paused by operator', tone: 'cobalt' };
      }
      if (activeReliefKey === 'contention' && indexerPaused && idx === 0) {
        return { ...r, load: '19%', wait: '2.1 ms', state: 'Recovered', tone: 'cobalt' };
      }
      return r;
    });
    const bars = (activeReliefKey === 'contention' && indexerPaused) ? [22, 12, 4] : base.bars;

    const svgEl = document.getElementById('relief-svg');
    if (svgEl) {
      let content = '';
      // Stepped architectural strata in clean orthographic projection
      const yOffsets = [44, 108, 172];
      rows.forEach((row, i) => {
        const y = yOffsets[i];
        const barW = Math.max(24, Math.round((bars[i] / 100) * 430));
        const isSel = i === selectedStratumIdx;
        const seamColor = row.tone === 'ember' ? '#FF5E2B' : (row.tone === 'unknown' ? '#6D7688' : '#75A7FF');
        content += '<g data-stratum-idx="' + i + '">';
        content += '<rect x="24" y="' + y + '" width="552" height="46" fill="' + (isSel ? '#1A1D24' : '#111317') + '" stroke="' + (isSel ? seamColor : '#2E3442') + '" stroke-width="' + (isSel ? 2 : 1) + '"/>';
        if (base.gap) {
          content += '<line x1="150" y1="' + (y + 23) + '" x2="490" y2="' + (y + 23) + '" stroke="#6D7688" stroke-width="2" stroke-dasharray="8 8"/>';
          content += '<text x="160" y="' + (y + 18) + '" fill="#BAC2D0" font-family="JetBrains Mono, monospace" font-size="11">OPEN GAP: 14:02:10 to 14:02:18 (UNMEASURED)</text>';
        } else {
          content += '<rect x="148" y="' + (y + 11) + '" width="' + barW + '" height="24" fill="#2E3442"/>';
          content += '<rect x="148" y="' + (y + 33) + '" width="' + barW + '" height="3" fill="' + seamColor + '"/>';
        }
        content += '<text x="36" y="' + (y + 20) + '" fill="#F7F6F4" font-family="Inter, sans-serif" font-size="12" font-weight="600">' + row.name + '</text>';
        content += '<text x="36" y="' + (y + 36) + '" fill="#BAC2D0" font-family="JetBrains Mono, monospace" font-size="10">PID ' + row.pid + ' | ' + row.load + '</text>';
        content += '</g>';
      });
      svgEl.innerHTML = content;
    }

    const tbody = document.getElementById('relief-tbody');
    if (tbody) {
      tbody.innerHTML = rows.map((row, idx) => {
        const cls = idx === selectedStratumIdx ? (row.tone === 'ember' ? 'ember-row' : 'selected-row') : '';
        return '<tr class="' + cls + '">' +
          '<td>' + row.name + '</td>' +
          '<td>' + row.pid + '</td>' +
          '<td>' + row.load + '</td>' +
          '<td>' + row.wait + '</td>' +
          '<td>' + row.state + '</td>' +
          '</tr>';
      }).join('');
    }

    const summaryEl = document.getElementById('relief-summary');
    if (summaryEl) {
      summaryEl.textContent = (activeReliefKey === 'contention' && indexerPaused)
        ? 'PID 4812 paused by operator. Compositor wait dropped from 28.4 ms to 2.1 ms.'
        : base.summary;
    }

    if (reliefActionBtn) {
      if (activeReliefKey === 'contention' && !indexerPaused) {
        reliefActionBtn.disabled = false;
        reliefActionBtn.textContent = base.actionLabel;
      } else if (activeReliefKey === 'contention' && indexerPaused) {
        reliefActionBtn.disabled = false;
        reliefActionBtn.textContent = 'Resume background indexer';
      } else {
        reliefActionBtn.disabled = true;
        reliefActionBtn.textContent = base.actionLabel + ' (disabled)';
      }
    }
    if (reliefConfirmBox) reliefConfirmBox.hidden = true;
  }

  reliefFixtureBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeReliefKey = btn.dataset.reliefFixture;
      indexerPaused = false;
      selectedStratumIdx = activeReliefKey === 'contention' ? 2 : 0;
      reliefFixtureBtns.forEach(b => b.setAttribute('aria-selected', String(b === btn)));
      renderRelief();
    });
  });

  document.querySelectorAll('[data-select-stratum]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedStratumIdx = parseInt(btn.dataset.selectStratum, 10);
      document.querySelectorAll('[data-select-stratum]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      renderRelief();
    });
  });

  if (reliefMonoBtn) {
    reliefMonoBtn.addEventListener('click', () => {
      const panel = document.getElementById('relief-canvas-panel');
      const next = !panel.classList.contains('monochrome-mode');
      panel.classList.toggle('monochrome-mode', next);
      reliefMonoBtn.setAttribute('aria-pressed', String(next));
    });
  }

  if (reliefActionBtn && reliefConfirmBox) {
    reliefActionBtn.addEventListener('click', () => {
      if (activeReliefKey !== 'contention') return;
      if (indexerPaused) {
        indexerPaused = false;
        renderRelief();
      } else {
        reliefConfirmBox.hidden = false;
      }
    });
    const confirmYes = document.getElementById('relief-confirm-yes');
    const confirmCancel = document.getElementById('relief-confirm-cancel');
    if (confirmYes) {
      confirmYes.addEventListener('click', () => {
        indexerPaused = true;
        renderRelief();
      });
    }
    if (confirmCancel) {
      confirmCancel.addEventListener('click', () => {
        reliefConfirmBox.hidden = true;
        reliefActionBtn.focus();
      });
    }
  }
  renderRelief();

  /* ---------- 7. Spread 07: Causal Handoff & Unknown States ("Relay" Console) ---------- */
  const RELAY_STEPS = [
    {
      title: '1. Patch staged',
      stages: ['Done', 'Staged', 'Not run', 'Not started'],
      classes: ['is-done', 'is-done', '', ''],
      canApply: false,
      reason: 'Run verification tests before applying cache.ts.',
      log: 'git diff --stat: cache.ts | 2 +-\nWaiting for test execution.'
    },
    {
      title: '2. Test interrupted (Result Unknown)',
      stages: ['Done', 'Staged', 'Result unknown', 'Blocked'],
      classes: ['is-done', 'is-done', 'is-unknown', ''],
      canApply: false,
      reason: 'Apply disabled: test process terminated on SIGTERM before reporting a verdict. Prior run is stale.',
      log: '14:24:08 [test] running cache_key_locale_spec...\n14:24:19 [test] exited on signal 15 (SIGTERM)\nVerdict: RESULT UNKNOWN (not a pass, not a fail).'
    },
    {
      title: '3. Re-run requested (In Flight)',
      stages: ['Done', 'Staged', 'Requested...', 'Blocked'],
      classes: ['is-done', 'is-done', 'is-unknown', ''],
      canApply: false,
      reason: 'Requested does not mean completed. Apply stays locked until runner returns exit 0.',
      log: '14:25:02 [runner] request accepted (job #904)\n14:25:03 [runner] executing 4 assertions...'
    },
    {
      title: '4. Verified pass (Apply Enabled)',
      stages: ['Done', 'Staged', 'Passed (4/4)', 'Ready'],
      classes: ['is-done', 'is-done', 'is-pass', 'is-done'],
      canApply: true,
      reason: 'All 4 assertions passed on current diff (19 ms). Operator may now apply patch.',
      log: '14:25:04 [runner] 4 passed, 0 failed in 19 ms\nCache key includes locale parameter. Ready to apply.'
    }
  ];

  let relayStep = 1;
  let relayApplied = false;
  const relayBtns = Array.from(document.querySelectorAll('[data-relay-step]'));
  const relayApplyBtn = document.getElementById('relay-apply-btn');

  function renderRelay() {
    const s = RELAY_STEPS[relayStep];
    relayBtns.forEach(b => b.setAttribute('aria-selected', String(parseInt(b.dataset.relayStep, 10) === relayStep)));
    const rail = document.getElementById('relay-stage-rail');
    const labels = ['01 Read cache.ts', '02 Patch locale key', '03 Verify tests', '04 Deploy / Apply'];
    if (rail) {
      rail.innerHTML = labels.map((lbl, i) => {
        const st = (relayApplied && i === 3) ? 'Applied' : s.stages[i];
        const cls = (relayApplied && i === 3) ? 'is-pass' : s.classes[i];
        return '<div class="stage-node ' + cls + '">' +
          '<span class="mono" style="font-size:0.74rem;color:var(--ink-2)">' + lbl + '</span>' +
          '<strong>' + st + '</strong>' +
          '</div>';
      }).join('');
    }
    const logEl = document.getElementById('relay-log');
    if (logEl) logEl.textContent = s.log;
    const reasonEl = document.getElementById('relay-reason');
    if (reasonEl) {
      reasonEl.textContent = relayApplied
        ? 'Patch applied to cache.ts after verified pass (4/4 assertions, 19 ms).'
        : s.reason;
    }
    if (relayApplyBtn) {
      relayApplyBtn.disabled = !s.canApply || relayApplied;
      relayApplyBtn.textContent = relayApplied ? 'Patch applied' : 'Apply patch to cache.ts';
    }
  }

  relayBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      relayStep = parseInt(btn.dataset.relayStep, 10);
      relayApplied = false;
      renderRelay();
    });
  });
  if (relayApplyBtn) {
    relayApplyBtn.addEventListener('click', () => {
      if (RELAY_STEPS[relayStep].canApply) {
        relayApplied = true;
        renderRelay();
      }
    });
  }
  const relaySimPassBtn = document.getElementById('relay-sim-pass-btn');
  if (relaySimPassBtn) {
    relaySimPassBtn.addEventListener('click', () => {
      relayStep = 3;
      relayApplied = false;
      renderRelay();
    });
  }
  renderRelay();

  /* ---------- 8. Spread 08: Paper & Evidence Inset ("Wick" Calendar Proposal) ---------- */
  const CAL_TICKS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00'];
  const calState = {
    Studio: ['Busy', 'Free', 'Free', 'Busy', 'Free', 'Free'],
    Design: ['Free', 'Busy', 'Free', 'Busy', 'Free', 'Busy'],
    Press:  ['Busy', 'Free', 'Free', 'Free', 'Free', 'Free']
  };
  let wickCommitted = false;

  function findSharedSlot() {
    for (let i = 0; i < CAL_TICKS.length; i++) {
      if (calState.Studio[i] === 'Free' && calState.Design[i] === 'Free' && calState.Press[i] === 'Free') {
        return i;
      }
    }
    return -1;
  }

  function renderWick() {
    const grid = document.getElementById('wick-cal-grid');
    const inset = document.getElementById('wick-inset-active');
    const receipt = document.getElementById('wick-receipt');
    const proposeBtn = document.getElementById('wick-propose-btn');
    const noteEl = document.getElementById('wick-proposal-note');

    const sharedIdx = findSharedSlot();
    const slotLabel = sharedIdx >= 0 ? 'Thursday, ' + CAL_TICKS[sharedIdx] + ' to ' + CAL_TICKS[sharedIdx].slice(0, 2) + ':30' : 'No shared opening';

    if (inset && receipt) {
      inset.hidden = wickCommitted;
      receipt.hidden = !wickCommitted;
      if (wickCommitted) {
        document.getElementById('wick-receipt-time').textContent = 'Proposed: ' + slotLabel + ' (Studio, Design, Press)';
      }
    }

    if (grid) {
      let html = '<span class="cal-tick">Team</span>' + CAL_TICKS.map(t => '<span class="cal-tick">' + t + '</span>').join('');
      Object.keys(calState).forEach(team => {
        html += '<span class="cal-row-label">' + team + '</span>';
        calState[team].forEach((val, idx) => {
          const isProp = idx === sharedIdx && val === 'Free';
          const cls = val === 'Busy' ? 'is-busy' : (isProp ? 'is-proposed' : '');
          const label = isProp ? 'Free*' : val;
          html += '<button type="button" class="cal-slot ' + cls + '" data-cal-team="' + team + '" data-cal-idx="' + idx + '" aria-label="' + team + ' at ' + CAL_TICKS[idx] + ': ' + val + '. Click to toggle.">' + label + '</button>';
        });
      });
      grid.innerHTML = html;
      grid.querySelectorAll('.cal-slot').forEach(btn => {
        btn.addEventListener('click', () => {
          const t = btn.dataset.calTeam;
          const i = parseInt(btn.dataset.calIdx, 10);
          calState[t][i] = calState[t][i] === 'Free' ? 'Busy' : 'Free';
          renderWick();
        });
      });
    }

    if (noteEl) {
      noteEl.textContent = sharedIdx >= 0
        ? 'Earliest verified shared opening: ' + slotLabel + '. Click any cell to simulate a conflict.'
        : 'All six hours have at least one busy calendar. Clear a Busy cell to restore a shared opening.';
    }
    if (proposeBtn) {
      proposeBtn.disabled = sharedIdx < 0;
      proposeBtn.textContent = sharedIdx >= 0 ? 'Propose ' + slotLabel : 'No shared slot available';
    }
  }

  const wickProposeBtn = document.getElementById('wick-propose-btn');
  const wickUndoBtn = document.getElementById('wick-undo-btn');
  if (wickProposeBtn) {
    wickProposeBtn.addEventListener('click', () => {
      if (findSharedSlot() >= 0) {
        wickCommitted = true;
        renderWick();
      }
    });
  }
  if (wickUndoBtn) {
    wickUndoBtn.addEventListener('click', () => {
      wickCommitted = false;
      renderWick();
      if (wickProposeBtn) wickProposeBtn.focus();
    });
  }
  renderWick();

  /* ---------- 9. Spread 09: Motion, Focus, Dialog & Three-State Resilience Bench ---------- */
  let motionDurMs = 360;
  let motionSpeedScale = 1;
  const motionDurBtns = Array.from(document.querySelectorAll('[data-motion-dur]'));
  const motionTriggerBtn = document.getElementById('motion-trigger-btn');
  const motionSlowBtn = document.getElementById('motion-slow-btn');
  const trackGlide = document.getElementById('track-glide');
  const trackSnap = document.getElementById('track-snap');

  function applyMotionDurs() {
    const ms = Math.round(motionDurMs * motionSpeedScale);
    const rG = trackGlide && trackGlide.querySelector('.motion-runner');
    const rS = trackSnap && trackSnap.querySelector('.motion-runner');
    if (rG) rG.style.transition = 'transform ' + ms + 'ms cubic-bezier(0.16, 1, 0.3, 1)';
    if (rS) rS.style.transition = 'transform ' + ms + 'ms cubic-bezier(0.2, 0, 0, 1)';
    const readout = document.getElementById('motion-curve-readout');
    if (readout) readout.textContent = 'Duration: ' + motionDurMs + 'ms (' + (motionSpeedScale === 1 ? '1x' : '0.25x inspection') + ')';
  }

  motionDurBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      motionDurMs = parseInt(btn.dataset.motionDur, 10);
      motionDurBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      applyMotionDurs();
    });
  });
  if (motionSlowBtn) {
    motionSlowBtn.addEventListener('click', () => {
      motionSpeedScale = motionSpeedScale === 1 ? 4 : 1;
      motionSlowBtn.setAttribute('aria-pressed', String(motionSpeedScale === 4));
      applyMotionDurs();
    });
  }
  if (motionTriggerBtn && trackGlide && trackSnap) {
    motionTriggerBtn.addEventListener('click', () => {
      applyMotionDurs();
      const next = !trackGlide.classList.contains('at-end');
      trackGlide.classList.toggle('at-end', next);
      trackSnap.classList.toggle('at-end', next);
    });
  }
  applyMotionDurs();

  // Hit-target inspector + native <dialog> focus proof
  const hitInspectBtn = document.getElementById('toggle-hit-inspect');
  if (hitInspectBtn) {
    hitInspectBtn.addEventListener('click', () => {
      const s9 = document.getElementById('spread-09');
      const next = !s9.classList.contains('hit-inspect-active');
      s9.classList.toggle('hit-inspect-active', next);
      hitInspectBtn.setAttribute('aria-pressed', String(next));
    });
  }

  const openDialogBtn = document.getElementById('open-proof-dialog');
  const proofDialog = document.getElementById('proof-dialog');
  const closeDialogBtn = document.getElementById('close-proof-dialog');
  if (openDialogBtn && proofDialog) {
    openDialogBtn.addEventListener('click', () => proofDialog.showModal());
    if (closeDialogBtn) {
      closeDialogBtn.addEventListener('click', () => {
        proofDialog.close();
        openDialogBtn.focus();
      });
    }
    proofDialog.addEventListener('close', () => openDialogBtn.focus());
  }

  // R-27 Three-State Resilience Proof
  const RESILIENCE_STATES = {
    loaded: '<span class="status-tag status-cobalt">[MEASURED] 3 calibration probes active</span><p style="font-size:0.9rem;color:var(--ink-2)">Probe A: 22.0 C (within +/-0.1 C) | Probe B: 22.1 C | Probe C: 22.0 C. Last sample 12 seconds ago.</p>',
    empty: '<span class="status-tag status-info">[EMPTY] No calibration probes paired yet</span><p style="font-size:0.9rem;color:var(--ink-2)">Connect a probe or load the reference fixture to begin collecting thermal samples.</p><div><button type="button" class="btn btn-ember" id="resilience-load-fixture">Load reference fixture</button></div>',
    loading: '<span class="status-tag status-cobalt">[LOADING] Reading probe calibration table...</span><div class="progress-bar-calm" role="progressbar" aria-valuenow="62" aria-valuemin="0" aria-valuemax="100" aria-label="Loading calibration table"><div class="progress-bar-calm-fill"></div></div><p style="font-size:0.86rem;color:var(--ink-2)">Reading 3 channels from local bus. Calm bar, zero flashing strobe.</p>',
    error: '<span class="status-tag status-err">[ERROR] Probe C bus timeout after 3000 ms</span><p style="font-size:0.9rem;color:var(--ink-2)">Prior readings for Probe A and B remain preserved. Check cable seat and retry.</p><div><button type="button" class="btn btn-ember" id="resilience-retry-btn">Retry Probe C read</button></div>'
  };

  const resBtns = Array.from(document.querySelectorAll('[data-res-state]'));
  function setResilienceState(st) {
    const box = document.getElementById('resilience-box');
    if (!box) return;
    resBtns.forEach(b => b.setAttribute('aria-selected', String(b.dataset.resState === st)));
    box.innerHTML = RESILIENCE_STATES[st] || '';
    const loadBtn = document.getElementById('resilience-load-fixture');
    if (loadBtn) loadBtn.addEventListener('click', () => setResilienceState('loaded'));
    const retryBtn = document.getElementById('resilience-retry-btn');
    if (retryBtn) retryBtn.addEventListener('click', () => setResilienceState('loaded'));
  }
  resBtns.forEach(btn => btn.addEventListener('click', () => setResilienceState(btn.dataset.resState)));
  setResilienceState('empty');

  /* ---------- 10. Spread 10: Live In-Browser Self-Audit Gate ---------- */
  const runAuditBtn = document.getElementById('run-live-audit');
  function runSelfAudit() {
    const out = document.getElementById('audit-results');
    if (!out) return;

    const visibleText = document.body.innerText || '';
    const emDashMatches = visibleText.match(/\u2014/g) || [];
    const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;

    let blurCount = 0;
    document.querySelectorAll('*').forEach(el => {
      const bf = getComputedStyle(el).backdropFilter;
      if (bf && bf !== 'none') blurCount++;
    });

    const imgs = Array.from(document.querySelectorAll('img'));
    const imgsReady = imgs.every(img => img.complete && img.naturalWidth > 0 && img.hasAttribute('width') && img.hasAttribute('height'));

    const heroImg = document.querySelector('#spread-01 img');
    const heroPriority = heroImg && heroImg.getAttribute('fetchpriority') === 'high' && heroImg.getAttribute('loading') !== 'lazy';

    const loadedFonts = document.fonts ? Array.from(document.fonts).filter(f => f.status === 'loaded').length : 0;

    const controls = Array.from(document.querySelectorAll('button, a[href], input[type="range"]')).filter(el => el.offsetParent !== null);
    const deadLinks = Array.from(document.querySelectorAll('a[href^="#"]')).filter(a => !document.querySelector(a.getAttribute('href'))).length;

    const checks = [
      { label: 'R-02 Em-dash count in rendered prose', value: String(emDashMatches.length), pass: emDashMatches.length === 0 },
      { label: 'R-10 Computed backdrop-filter elements', value: String(blurCount), pass: blurCount === 0 },
      { label: 'R-03 Horizontal overflow at ' + window.innerWidth + 'px', value: overflow ? 'OVERFLOW' : '0px', pass: !overflow },
      { label: 'R-24 Broken internal anchor links', value: String(deadLinks), pass: deadLinks === 0 },
      { label: 'R-40 Images loaded with width/height', value: imgs.length + '/' + imgs.length, pass: imgsReady },
      { label: 'R-40 Hero fetchpriority=high (non-lazy)', value: heroPriority ? 'YES' : 'NO', pass: Boolean(heroPriority) },
      { label: 'Offline embedded OFL font faces loaded', value: String(loadedFonts), pass: loadedFonts >= 3 },
      { label: 'Visible interactive controls verified', value: String(controls.length), pass: controls.length >= 25 }
    ];

    out.innerHTML = checks.map(c =>
      '<li class="audit-item">' +
      '<span>' + c.label + '</span>' +
      '<strong class="' + (c.pass ? 'status-ok' : 'status-err') + '">' + (c.pass ? 'PASS' : 'FAIL') + ' (' + c.value + ')</strong>' +
      '</li>'
    ).join('');
  }

  if (runAuditBtn) {
    runAuditBtn.addEventListener('click', runSelfAudit);
  }
  window.addEventListener('load', () => {
    setTimeout(runSelfAudit, 120);
  });
})();
