{
  const P = [
    { id: 'p1', n: '01', t: 'UWB–VIO Fusion for Mars UAV Swarm Localization', m: 'IAC 2026 · First author', s: "Inter-vehicle UWB ranges fused with each drone's VIO so the whole swarm stays on track over low-texture terrain.", lat: 28, lon: -35 },
    { id: 'p2', n: '02', t: 'ROS-Based Swarm UAV', m: 'B.Sc. thesis', s: 'Mission software for a five-UAV swarm on ROS Noetic: route planning, human tracking, area scanning and target handoff.', lat: -18, lon: 30 },
    { id: 'p3', n: '03', t: 'Multi-Agent RL Traffic Signal Control', m: 'Benchmark', s: 'Coordinated multi-agent RL traffic signal controllers on a real 4×4 network, across CityFlow and SUMO.', lat: 40, lon: 95 },
    { id: 'p4', n: '04', t: 'rotAY: Route Optimization for Lunar Rovers', m: 'TUA Astro Hackathon · Team lead', s: 'Two-layer route planner on NASA LRO elevation data, combining a genetic algorithm with real-time A*.', lat: -32, lon: 150 },
    { id: 'p5', n: '05', t: 'IoT-Based Fully Autonomous UAV', m: 'Teknofest 2025', s: 'Autonomous route computation and payload drop, with a cloud MQTT link to the ground station.', lat: 8, lon: -130 },
    { id: 'p6', n: '06', t: 'Turtlebot3 Cleaner', m: 'ROS Noetic', s: 'QR-code-driven cleaning robot with SLAM mapping and autonomous navigation.', lat: -40, lon: -80 }
  ];
  const wrap = document.getElementById('planet');
  const cv = document.getElementById('planet-cv');
  const panel = document.getElementById('pin-panel');
  const legend = document.getElementById('pin-legend');
  if (wrap && cv && panel && legend) {
    const ctx = cv.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const D = Math.PI / 180, TILT = 0.38;
    let W = 0, H = 0, R = 0, cx = 0, cy = 0;
    let yaw = 0.4, target = null, hover = null, active = null, drag = null, last = 0;

    const pts = [];
    const N = 1500, g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), a = g * i;
      pts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
    }
    P.forEach(p => {
      const la = p.lat * D, lo = p.lon * D;
      p.v = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
    });

    function size() {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      R = Math.min(W / 3.4, H * 0.36); cx = W / 2; cy = H / 2;
    }
    function proj(v) {
      const cy0 = Math.cos(yaw), sy = Math.sin(yaw);
      const x1 = v[0] * cy0 + v[2] * sy, z1 = -v[0] * sy + v[2] * cy0;
      const ct = Math.cos(TILT), st = Math.sin(TILT);
      const y2 = v[1] * ct - z1 * st, z2 = v[1] * st + z1 * ct;
      return { x: cx + x1 * R, y: cy - y2 * R, z: z2 };
    }
    function ring(front) {
      ctx.lineWidth = 1;
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        const v = [Math.cos(a) * 1.55, 0.08 * Math.sin(a * 2), Math.sin(a) * 1.55];
        const ct = Math.cos(TILT + 0.12), st = Math.sin(TILT + 0.12);
        const y2 = v[1] * ct - v[2] * st, z2 = v[1] * st + v[2] * ct;
        if ((z2 >= 0) !== front) continue;
        if (!front && Math.hypot(v[0], y2) < 1) continue;
        ctx.fillStyle = `rgba(244,244,240,${front ? 0.55 : 0.18})`;
        ctx.fillRect(cx + v[0] * R - 0.8, cy - y2 * R - 0.8, 1.6, 1.6);
      }
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      ring(false);
      for (const v of pts) {
        const p = proj(v);
        const k = (p.z + 1) / 2;
        if (p.z > 0) {
          ctx.fillStyle = `rgba(244,244,240,${0.25 + k * k * k * 0.75})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, 0.5 + k * k * 1.5, 0, 6.283); ctx.fill();
        } else {
          ctx.fillStyle = `rgba(244,244,240,${0.04 + k * 0.18})`;
          ctx.fillRect(p.x - 0.4, p.y - 0.4, 0.8, 0.8);
        }
      }
      ring(true);
      for (const m of P) {
        const p = proj(m.v); m.s2 = p;
        if (p.z < -0.05) continue;
        const on = m === hover || m === active;
        const pulse = still ? 0 : (Math.sin(t / 380 + m.lat) + 1) / 2;
        ctx.strokeStyle = `rgba(244,244,240,${0.35 + 0.4 * (1 - pulse)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(p.x, p.y, 7 + pulse * 6 + (on ? 3 : 0), 0, 6.283); ctx.stroke();
        ctx.fillStyle = on ? '#ffe600' : '#f4f4f0';
        ctx.beginPath(); ctx.arc(p.x, p.y, on ? 5.5 : 4.5, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(244,244,240,.9)';
        ctx.font = '600 11px ui-monospace,Menlo,Consolas,monospace';
        ctx.fillText(m.n, p.x + 10, p.y - 8);
      }
    }
    function shortest(a, b) { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; }
    function tick(t) {
      const dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (target !== null) {
        const d = shortest(yaw, target); yaw += d * 0.08;
        if (Math.abs(d) < 0.002) target = null;
      } else if (!drag && !hover && !active && !still) {
        yaw += dt * 0.00012;
      }
      draw(t);
      requestAnimationFrame(tick);
    }
    function pick(ex, ey) {
      const r = cv.getBoundingClientRect(), x = ex - r.left, y = ey - r.top;
      let best = null, bd = 18;
      for (const m of P) { const p = m.s2; if (!p || p.z < -0.05) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = m; } }
      return best;
    }
    function show(m) {
      active = m; target = -Math.atan2(m.v[0], m.v[2]);
      panel.querySelector('.pin-n').textContent = 'Project ' + m.n;
      panel.querySelector('.pin-t').textContent = m.t;
      panel.querySelector('.pin-m').textContent = m.m;
      panel.querySelector('.pin-s').textContent = m.s;
      panel.querySelector('.pin-go').setAttribute('href', 'projects.html#' + m.id);
      panel.hidden = false;
      legend.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === m.id)));
    }
    function hide() {
      active = null; panel.hidden = true;
      legend.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
    }
    legend.innerHTML = P.map(m => `<button type="button" class="mono" data-id="${m.id}" aria-pressed="false" title="${m.t}">${m.n}</button>`).join('');
    legend.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const m = P.find(p => p.id === b.dataset.id); if (active === m) hide(); else show(m); });
    panel.querySelector('.pin-x').addEventListener('click', hide);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && active) hide(); });

    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y0: yaw, moved: false }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => {
      if (drag) {
        const dx = e.clientX - drag.x;
        if (Math.abs(dx) > 4) drag.moved = true;
        if (drag.moved) { target = null; yaw = drag.y0 + dx * 0.008; }
      } else {
        hover = pick(e.clientX, e.clientY);
        cv.style.cursor = hover ? 'pointer' : 'grab';
      }
    });
    cv.addEventListener('pointerup', e => {
      if (drag && !drag.moved) { const m = pick(e.clientX, e.clientY); if (m) show(m); else if (active) hide(); }
      drag = null;
    });
    cv.addEventListener('pointerleave', () => { hover = null; });

    size();
    new ResizeObserver(size).observe(cv);
    requestAnimationFrame(tick);
  }
}
