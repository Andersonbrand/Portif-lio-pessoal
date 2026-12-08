// Grade de pontos da seção de contato, reativa ao mouse.
//  - perto do cursor os pontos crescem, acendem (âmbar → claro) e se esticam na direção do movimento;
//  - o cursor "puxa" de leve a grade (efeito de lente) e ela volta ao lugar com suavidade;
//  - clique ou toque dispara uma onda circular;
//  - parada, uma onda diagonal discreta passa pela grade, para o efeito existir também no celular;
//  - só desenha com a seção na tela, e respeita "reduzir movimento".
import { vida, reduzido } from './rolagem.js';

const ESPACO = 26;
const RAIO = 170;
const PULSO_MS = 1100;
const suave = k => k * k * (3 - 2 * k);
const lim = v => Math.max(0, Math.min(1, v));

function cor(nome, padrao) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  const m = /^#([0-9a-f]{6})$/i.exec(v);
  if (!m) return padrao;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function iniciarGrade() {
  const canvas = document.querySelector('[data-grade]');
  const host = canvas?.parentElement;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !host || !ctx) return;

  const A = cor('--acento', [242, 166, 90]);
  const B = cor('--acento-claro', [255, 233, 207]);
  const BASE = 1.15;
  let w = 0, h = 0, raf = 0, visivel = false;
  const ptr = { x: 0, y: 0, dentro: false };
  const sm = { x: 0, y: 0, vx: 0, vy: 0, forca: 0, pronto: false };
  const pulsos = [];

  function medir() {
    const r = host.getBoundingClientRect();
    w = r.width; h = r.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduzido) desenhar(performance.now());
  }

  function desenhar(agora) {
    ctx.clearRect(0, 0, w, h);
    const px = sm.x, py = sm.y;
    if (ptr.dentro) {
      if (!sm.pronto) { sm.x = ptr.x; sm.y = ptr.y; sm.pronto = true; }
      else { sm.x += (ptr.x - sm.x) * 0.17; sm.y += (ptr.y - sm.y) * 0.17; }
    }
    sm.vx += (sm.x - px - sm.vx) * 0.2;
    sm.vy += (sm.y - py - sm.vy) * 0.2;
    sm.forca += ((ptr.dentro ? 1 : 0) - sm.forca) * 0.09;

    const vel = Math.hypot(sm.vx, sm.vy);
    const ang = Math.atan2(sm.vy, sm.vx);
    const estica = 1 + Math.min(vel, 26) * 0.07;
    while (pulsos.length && agora - pulsos[0].t > PULSO_MS) pulsos.shift();

    const cols = Math.ceil(w / ESPACO) + 1, rows = Math.ceil(h / ESPACO) + 1;
    const ox = (w - (cols - 1) * ESPACO) / 2, oy = (h - (rows - 1) * ESPACO) / 2;

    ctx.fillStyle = 'rgba(163,157,150,0.2)';
    ctx.beginPath();
    const ativos = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const bx = ox + i * ESPACO, by = oy + j * ESPACO;
        let inf = 0;
        const dx = bx - sm.x, dy = by - sm.y;
        if (sm.forca > 0.01) {
          const d = Math.hypot(dx, dy);
          if (d < RAIO) inf = suave(1 - d / RAIO) * sm.forca;
        }
        for (let p = 0; p < pulsos.length; p++) {
          const idade = (agora - pulsos[p].t) / PULSO_MS;
          const anel = idade * 340;
          const dd = Math.abs(Math.hypot(bx - pulsos[p].x, by - pulsos[p].y) - anel);
          if (dd < 46) inf += (1 - dd / 46) * (1 - idade) * 0.85;
        }
        if (!reduzido) {
          const ocioso = 0.5 + 0.5 * Math.sin((bx + by) * 0.011 - agora * 0.0008);
          inf += Math.pow(ocioso, 8) * 0.16;
        }
        if (inf < 0.02) { ctx.moveTo(bx + BASE, by); ctx.arc(bx, by, BASE, 0, Math.PI * 2); }
        else ativos.push({ x: bx, y: by, inf: Math.min(1, inf), dx });
      }
    }
    ctx.fill();

    for (const a of ativos) {
      const k = a.inf;
      const puxa = sm.forca * k * 0.1;
      const x = a.x - (a.x - sm.x) * puxa, y = a.y - (a.y - sm.y) * puxa;
      const r = BASE + k * 3.1;
      const t = lim(0.5 + a.dx / (RAIO * 2));
      const c = A.map((v, n) => Math.round(v + (B[n] - v) * t));
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${0.22 + k * 0.73})`;
      ctx.beginPath();
      ctx.ellipse(x, y, r * (1 + (estica - 1) * k), r, ang, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const laco = agora => { if (!visivel) return; desenhar(agora); raf = requestAnimationFrame(laco); };
  const local = e => {
    const r = host.getBoundingClientRect();
    ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
    ptr.dentro = ptr.x >= -40 && ptr.x <= r.width + 40 && ptr.y >= -40 && ptr.y <= r.height + 40;
  };

  const io = new IntersectionObserver(([en]) => {
    visivel = en.isIntersecting;
    cancelAnimationFrame(raf);
    if (visivel && !reduzido) raf = requestAnimationFrame(laco);
    else if (visivel) desenhar(performance.now());
  });
  io.observe(host);
  const ro = new ResizeObserver(medir);
  ro.observe(host);
  medir();

  const opt = { passive: true, signal: vida.sinal };
  if (!reduzido) {
    window.addEventListener('pointermove', local, opt);
    window.addEventListener('pointerdown', e => { local(e); if (ptr.dentro) pulsos.push({ x: ptr.x, y: ptr.y, t: performance.now() }); }, opt);
    window.addEventListener('pointerup', e => { if (e.pointerType === 'touch') ptr.dentro = false; }, opt);
    document.addEventListener('pointerleave', () => { ptr.dentro = false; }, { signal: vida.sinal });
  }
  vida.sinal.addEventListener('abort', () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); });
}
