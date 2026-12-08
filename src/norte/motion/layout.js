// Medidas da página: ajusta as palavras gigantes ("Portfólio" no hero, "Anderson" no rodapé) e o nome do fecho à
// largura da tela, e posiciona o hero (palavra, texto, esfera e foto) com as proporções do conceito.
// Roda no load, quando as fontes chegam e no resize. As medidas saem como variáveis CSS no .hero.
import { tela } from './rolagem.js';

// mede a palavra a 100 px: largura, linha de base e altura das letras altas
function medir(el) {
  const antes = el.style.fontSize;
  el.style.fontSize = '100px';
  const caixa = el.getBoundingClientRect();
  // a largura é a do texto (o elemento pode ser um bloco na largura toda)
  const faixaTexto = document.createRange();
  faixaTexto.selectNodeContents(el);
  const larguraTexto = faixaTexto.getBoundingClientRect().width;
  const sonda = document.createElement('span');
  sonda.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  el.appendChild(sonda);
  const base = sonda.getBoundingClientRect().top - caixa.top;
  sonda.remove();
  const cs = getComputedStyle(el);
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
  // "Portfólio": a altura que conta é a das letras altas (P, f, l), sem o acento do ó
  const m = ctx.measureText((el.dataset.altura || el.textContent).trim());
  el.style.fontSize = antes;
  return { w: larguraTexto, base, alto: m.actualBoundingBoxAscent || 74 };
}

export const L = {};

export function ajustarPalavras() {
  // palavras gigantes de ponta a ponta (hero, rodapé)
  document.querySelectorAll('[data-palavra]').forEach(el => {
    const m = medir(el);
    const borda = Math.max(6, tela.w * 0.007);
    let f = ((tela.w - borda * 2) / m.w) * 100;
    if (el.classList.contains('hero__palavra') && !tela.celular) {
      // em tela muito larga a palavra não passa de 36% da altura
      f = Math.min(f, (tela.h * 0.36) / (m.alto / 100));
    }
    el.style.fontSize = `${f.toFixed(2)}px`;
    el._medida = { f, base: (m.base * f) / 100, alto: (m.alto * f) / 100, w: (m.w * f) / 100 };
  });
  // frase grande do fecho: ocupa a largura útil, com teto
  document.querySelectorAll('[data-ajusta]').forEach(el => {
    el.style.fontSize = '100px';
    const faixaTexto = document.createRange();
    faixaTexto.selectNodeContents(el);
    const w = faixaTexto.getBoundingClientRect().width;
    const util = tela.w - 2 * Math.min(72, Math.max(20, tela.w * 0.039));
    const teto = tela.celular ? 64 : Math.min(tela.h * 0.2, 180);
    el.style.fontSize = `${Math.min(teto, (util / w) * 100).toFixed(2)}px`;
  });
}

export function medirHero() {
  const hero = document.querySelector('.hero');
  const palavra = hero?.querySelector('.hero__palavra');
  if (!palavra) { L.hero = null; return; }
  const m = palavra._medida;
  const W = tela.w;
  const H = hero.getBoundingClientRect().height;
  const navH = tela.celular ? 64 : 96;
  let topoLetras;
  let cabeca; // onde começa a cabeça (topo da figura)
  let figH; // altura da figura, da cabeça ao pé da tela (e um pouco além)
  const bb = caixaFoto;
  const razao = ((bb.x1 - bb.x0) * bb.aspecto) / (bb.y1 - bb.y0); // largura / altura da figura
  if (tela.celular) {
    const nota = hero.querySelector('.hero__nota');
    const lead = hero.querySelector('.hero__lead');
    const leadFim = lead.offsetTop + lead.offsetHeight;
    hero.style.setProperty('--nota-topo', `${Math.round(leadFim + 18)}px`);
    const notaFim = leadFim + 18 + nota.offsetHeight;
    topoLetras = Math.max(notaFim + 40, H * 0.355);
    cabeca = topoLetras + m.alto * 0.1;
    figH = Math.min((H - cabeca) + H * 0.03, (W * 1.04) / razao);
  } else {
    topoLetras = Math.max(navH + 16, H * 0.137);
    cabeca = topoLetras + m.alto * 0.14;
    figH = Math.min((H - cabeca) + H * 0.04, (W * 0.62) / razao);
  }
  const figW = figH * razao;
  const S = figH / (bb.y1 - bb.y0); // altura do PNG inteiro
  const palavraTopo = topoLetras - (m.base - m.alto);
  const base = topoLetras + m.alto;
  hero.style.setProperty('--palavra-tam', `${m.f.toFixed(2)}px`);
  hero.style.setProperty('--palavra-topo', `${palavraTopo.toFixed(1)}px`);
  hero.style.setProperty('--base', `${base.toFixed(1)}px`);
  hero.style.setProperty('--foto-topo', `${cabeca.toFixed(1)}px`);
  hero.style.setProperty('--foto-h', `${figH.toFixed(1)}px`);
  hero.style.setProperty('--foto-w', `${figW.toFixed(1)}px`);
  hero.style.setProperty('--img-h', `${S.toFixed(1)}px`);
  hero.style.setProperty('--img-x', `${(-bb.x0 * bb.aspecto * S).toFixed(1)}px`);
  hero.style.setProperty('--img-y', `${(-bb.y0 * S).toFixed(1)}px`);
  // o pé da figura (corte reto na cintura) se dissolve nos últimos 16% dela
  hero.style.setProperty('--m-ini', `${((bb.y0 + (bb.y1 - bb.y0) * 0.84) * 100).toFixed(2)}%`);
  hero.style.setProperty('--m-fim', `${(bb.y1 * 100).toFixed(2)}%`);
  hero.style.setProperty('--acoes-topo', `${(H - (tela.celular ? 104 : 120)).toFixed(1)}px`);
  L.hero = { altura: H, topoLetras, base, cabeca, figH };
}

// A caixa da figura dentro do PNG (onde há pixel, não margem transparente): a foto é dimensionada pela pessoa,
// não pelo arquivo, então a cabeça sempre fica no tamanho e na altura certos, qualquer que seja o recorte.
export const caixaFoto = { x0: 0, y0: 0, x1: 1, y1: 1, aspecto: 0.8, lida: false };

export function lerCaixaFoto(img) {
  try {
    const nw = img.naturalWidth, nh = img.naturalHeight;
    if (!nw || !nh) return false;
    const k = Math.min(1, 360 / nw);
    const cw = Math.max(8, Math.round(nw * k)), ch = Math.max(8, Math.round(nh * k));
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, cw, ch);
    const d = g.getImageData(0, 0, cw, ch).data;
    const linha = new Uint16Array(ch), col = new Uint16Array(cw);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 40) { linha[y]++; col[x]++; }
    const min = 3;
    let y0 = 0, y1 = ch - 1, x0 = 0, x1 = cw - 1;
    while (y0 < ch && linha[y0] < min) y0++;
    while (y1 > y0 && linha[y1] < min) y1--;
    while (x0 < cw && col[x0] < min) x0++;
    while (x1 > x0 && col[x1] < min) x1--;
    if (y1 - y0 < ch * 0.2 || x1 - x0 < cw * 0.15) return false; // arquivo sem transparência útil
    Object.assign(caixaFoto, { x0: x0 / cw, y0: y0 / ch, x1: (x1 + 1) / cw, y1: (y1 + 1) / ch, aspecto: nw / nh, lida: true });
    return true;
  } catch { return false; }
}

export function medirTudo() {
  tela.w = document.documentElement.clientWidth || window.innerWidth;
  tela.h = window.innerHeight;
  tela.celular = tela.w <= 760;
  ajustarPalavras();
  medirHero();
  L.doc = document.documentElement.scrollHeight;
  L.w = tela.w;
  L.h = tela.h;
  L.celular = tela.celular;
}
