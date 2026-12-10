window.WhatIf = window.WhatIf || {};

/**
 * Timelines page: three paths from "Today" to day 90. Each path's shape is the
 * branch's own simulated trajectory for the scenario's first metric, so the
 * picture shows which timeline rises or falls, not a decorative fork.
 */
window.WhatIf.Multiverse = (function() {
  const COLORS = { A: '#E62429', B: '#38E1FF', C: '#A78BFA' };
  const SHAPES = { A: '●', B: '◆', C: '▲' };
  const BRANCHES = ['A', 'B', 'C'];
  // viewBox geometry
  const VB = { w: 900, h: 440 };
  const X0 = 70;           // "Today"
  const XSPLIT = 190;      // decision point
  const X90 = 690;         // day 90 (leaves room for end labels)
  const YTOP = 70, YBOT = 370, YMID = (70 + 370) / 2;
  let animations = [];
  let YS = YMID; // y of the decision point for the current render

  function init() {
    const W = window.WhatIf;
    const preset = W.Scenarios.current();
    if (!preset) { W.navigate('analysis'); return; }
    let results = null;
    try { results = W.Engine.simulate(W.state.currentPreset, W.state.sliderValues || {}); } catch { /* cards still work */ }
    const unit = Object.values(preset.kpiLabels || {})[0]?.unit || '';
    renderSVG(preset, results, unit);
    renderCards(preset, results, unit);
    attachInteractions();
    triggerAnimation();
  }

  function series(results, b) {
    return results?.branches?.[b]?.timeSeries?.fuelPrice || null;
  }

  function fmt(value, unit = '') {
    const n = Math.abs(value) >= 100 ? String(Math.round(value)) : Number(value).toFixed(1);
    return unit ? (unit === '%' ? `${n}%` : `${n} ${unit}`) : n;
  }

  // Build a smooth path through the trajectory (sampled every 5 days).
  function branchPath(values, yOf) {
    const pts = [[XSPLIT, YS]];
    for (let day = 5; day <= 90; day += 5) {
      pts.push([XSPLIT + (X90 - XSPLIT) * day / 90, yOf(values[Math.min(day, values.length - 1)])]);
    }
    // Catmull-Rom → cubic Bézier for a smooth, honest curve through every sample.
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return { d, end: pts[pts.length - 1] };
  }

  function renderSVG(preset, results, unit) {
    const svg = document.getElementById('multiverse-svg');
    if (!svg) return;
    svg.setAttribute('viewBox', `0 0 ${VB.w} ${VB.h}`);
    const e = window.WhatIf.Scenarios.escapeHTML;
    const all = BRANCHES.flatMap(b => series(results, b) || []);
    const min = all.length ? Math.min(...all) : 0, max = all.length ? Math.max(...all) : 1;
    const span = max - min || 1;
    // Use the full height; the decision point sits at the shared day-0 value.
    const yOf = v => YBOT - ((v - min) / span) * (YBOT - YTOP);
    const start = series(results, 'A')?.[0];
    YS = start === undefined ? YMID : yOf(start);

    const ticks = [0, 30, 60, 90].map(day => {
      const x = XSPLIT + (X90 - XSPLIT) * day / 90;
      return `<line x1="${x}" y1="${YTOP - 20}" x2="${x}" y2="${YBOT + 16}" class="mv-tick"/>
        <text x="${x}" y="${YBOT + 40}" class="mv-tick-label" text-anchor="middle">Day ${day}</text>`;
    }).join('');

    const paths = BRANCHES.map(b => {
      const values = series(results, b);
      const { d, end } = values ? branchPath(values, yOf) :
        { d: `M ${XSPLIT} ${YS} L ${X90} ${YMID + (BRANCHES.indexOf(b) - 1) * 110}`, end: [X90, YMID + (BRANCHES.indexOf(b) - 1) * 110] };
      const last = values ? values[values.length - 1] : null;
      return { b, d, end, last };
    });
    // Keep end labels from overlapping when two branches finish close together.
    const labelY = paths.map(p => p.end[1]).slice();
    const order = [0, 1, 2].sort((i, j) => labelY[i] - labelY[j]);
    for (let k = 1; k < 3; k++) {
      const prev = labelY[order[k - 1]], cur = order[k];
      if (labelY[cur] - prev < 40) labelY[cur] = prev + 40;
    }
    // ...and keep the stack inside the frame.
    const overflow = labelY[order[2]] - (YBOT + 10);
    if (overflow > 0) order.forEach(i => { labelY[i] -= overflow; });

    svg.innerHTML = `
      <defs>
        <filter id="mv-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
      </defs>
      <g class="mv-grid">${ticks}</g>
      <text x="${X90 + 2}" y="${YTOP - 34}" class="mv-axis-title" text-anchor="end">${e(results?.chartLabel || 'Trajectory')}${unit ? ` (${e(unit)})` : ''}</text>
      <path id="path-trunk" d="M ${X0} ${YS} L ${XSPLIT} ${YS}" class="mv-trunk"/>
      <g class="mv-origin">
        <circle cx="${X0}" cy="${YS}" r="6" class="mv-today-dot"/>
        <text x="${X0}" y="${YS - 18}" class="mv-today-label" text-anchor="middle">Today</text>
      </g>
      ${paths.map(p => `
        <g class="mv-branch" data-branch="${p.b}" style="--branch:${COLORS[p.b]}">
          <path d="${p.d}" class="mv-path-hit" data-branch="${p.b}"/>
          <path d="${p.d}" class="mv-path-glow" filter="url(#mv-soft)"/>
          <path id="path-${p.b}" d="${p.d}" class="mv-path branch-path" data-branch="${p.b}"/>
          <circle class="mv-pulse" r="4" cx="${XSPLIT}" cy="${YS}"/>
          <g id="node-${p.b}" class="mv-node" data-branch="${p.b}" tabindex="-1">
            <circle cx="${p.end[0]}" cy="${p.end[1]}" r="9" class="mv-end"/>
            <text x="${p.end[0] + 18}" y="${labelY[BRANCHES.indexOf(p.b)] - 4}" class="mv-end-name">${SHAPES[p.b]} ${p.b} · ${e(preset.branches[p.b].name)}</text>
            ${p.last !== null ? `<text x="${p.end[0] + 18}" y="${labelY[BRANCHES.indexOf(p.b)] + 14}" class="mv-end-value">${e(fmt(p.last, unit))} by day 90</text>` : ''}
          </g>
        </g>`).join('')}
      <circle id="nexus-point" cx="${XSPLIT}" cy="${YS}" r="8" class="mv-split"/>
      <text x="${XSPLIT}" y="${YS > YTOP + 40 ? YS - 18 : YS + 30}" class="mv-split-label" text-anchor="middle">Decision</text>
    `;
  }

  function renderCards(preset, results, unit) {
    const container = document.getElementById('multiverse-branches');
    if (!container) return;
    const e = window.WhatIf.Scenarios.escapeHTML;
    container.innerHTML = '';
    BRANCHES.forEach(b => {
      const data = preset.branches[b];
      const values = series(results, b);
      const card = document.createElement('button');
      card.type = 'button';
      card.setAttribute('aria-label', `Simulate timeline ${b}: ${data.name}`);
      card.className = 'mv-branch-card';
      card.dataset.branch = b;
      card.style.setProperty('--branch', COLORS[b]);
      card.innerHTML = `
        <span class="mv-branch-title"><span class="branch-shape shape-${b.toLowerCase()}">${SHAPES[b]}</span> Timeline ${b}: ${e(data.name)}</span>
        <span class="mv-branch-desc">${e(data.strategy)}</span>
        ${values ? `<span class="mv-branch-meta">Day 90: ${e(fmt(values[values.length - 1], unit))}</span>` : ''}`;
      container.appendChild(card);
    });
  }

  function triggerAnimation() {
    animations.forEach(a => a.cancel?.());
    animations = [];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const svg = document.getElementById('multiverse-svg');
    if (!svg) return;
    const trunk = document.getElementById('path-trunk');
    const draw = (path, delay, duration) => {
      if (!path?.getTotalLength) return;
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`;
      if (reduce) { path.style.strokeDashoffset = '0'; return; }
      path.style.strokeDashoffset = `${len}`;
      const anim = path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration, delay, fill: 'forwards', easing: 'cubic-bezier(.45,0,.2,1)' });
      animations.push(anim);
    };
    draw(trunk, 0, 450);
    svg.querySelectorAll('.mv-branch').forEach((group, i) => {
      const path = group.querySelector('.mv-path');
      const glow = group.querySelector('.mv-path-glow');
      const node = group.querySelector('.mv-node');
      const pulse = group.querySelector('.mv-pulse');
      const delay = 520 + i * 90, duration = 1400;
      draw(path, delay, duration);
      draw(glow, delay, duration);
      if (reduce) { node.style.opacity = '1'; pulse.style.opacity = '0'; return; }
      node.style.opacity = '0';
      animations.push(node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: delay + duration - 150, fill: 'forwards' }));
      // A point of light rides each path as it draws, then rests at the end.
      const len = path.getTotalLength();
      const t0 = performance.now() + delay;
      const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
      const step = now => {
        if (!pulse.isConnected) return;
        const t = Math.min(1, Math.max(0, (now - t0) / duration));
        const pt = path.getPointAtLength(len * ease(t));
        pulse.setAttribute('cx', pt.x); pulse.setAttribute('cy', pt.y);
        pulse.style.opacity = t > 0 && t < 1 ? '1' : '0';
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function attachInteractions() {
    const svg = document.getElementById('multiverse-svg');
    const container = document.getElementById('multiverse-container');
    const cards = document.querySelectorAll('.mv-branch-card');
    const focus = branch => {
      container?.classList.toggle('mv-focusing', Boolean(branch));
      svg?.querySelectorAll('.mv-branch').forEach(g => g.classList.toggle('mv-focus', g.dataset.branch === branch));
      cards.forEach(c => c.classList.toggle('mv-focus', c.dataset.branch === branch));
    };
    const select = branch => {
      if (window.WhatIf?.state) window.WhatIf.state.activeBranch = branch;
      window.WhatIf.navigate?.('simulate');
    };
    svg?.querySelectorAll('.mv-branch').forEach(g => {
      g.addEventListener('mouseenter', () => focus(g.dataset.branch));
      g.addEventListener('mouseleave', () => focus(null));
      g.addEventListener('click', () => select(g.dataset.branch));
    });
    cards.forEach(c => {
      c.addEventListener('mouseenter', () => focus(c.dataset.branch));
      c.addEventListener('mouseleave', () => focus(null));
      c.addEventListener('focus', () => focus(c.dataset.branch));
      c.addEventListener('blur', () => focus(null));
      c.addEventListener('click', () => select(c.dataset.branch));
    });
    const btnSimulateAll = document.getElementById('btn-simulate-all');
    if (btnSimulateAll) {
      btnSimulateAll.onclick = () => {
        if (window.WhatIf?.state) window.WhatIf.state.activeBranch = 'all';
        window.WhatIf.navigate?.('simulate');
      };
    }
  }

  return { init };
})();
