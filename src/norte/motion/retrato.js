// O retrato do hero: a foto, grande, no lugar do globo.
//  - com o mouse, as camadas (palavra, foto) deslocam em profundidades diferentes (paralaxe);
//  - ao rolar, a foto sobe em velocidades diferentes do conteúdo, só imagem segue a rolagem.
// Com movimento reduzido: tudo parado, tudo no lugar. No toque não há paralaxe do mouse.
import { tela, aCadaQuadro, amortecer, limitar, reduzido, vida } from './rolagem.js';
import { lerCaixaFoto, medirTudo } from './layout.js';

export function iniciarRetrato() {
  const hero = document.querySelector('.hero');
  const cena = hero?.querySelector('.hero__cena');
  if (!hero || !cena) return;

  // mede a figura dentro do PNG assim que a foto chega (e remede o hero)
  const foto = cena.querySelector('.hero__foto');
  const aoCarregar = () => { if (lerCaixaFoto(foto)) medirTudo(); };
  if (foto) { if (foto.complete) aoCarregar(); else foto.addEventListener('load', aoCarregar, { once: true, signal: vida.sinal }); }

  if (reduzido) { cena.classList.add('is-parada'); return; }

  let alvoX = 0;
  let alvoY = 0;
  let x = 0;
  let y = 0;
  let s = -1;
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    alvoX = limitar((e.clientX / tela.w - 0.5) * 2, -1, 1);
    alvoY = limitar((e.clientY / tela.h - 0.5) * 2, -1, 1);
  }, { passive: true, signal: vida.sinal });
  hero.addEventListener('pointerleave', () => { alvoX = alvoY = 0; }, { signal: vida.sinal });

  aCadaQuadro(dt => {
    // fora da primeira tela e meia nada é desenhado de novo
    if (tela.y > tela.h * 1.4) return;
    x = amortecer(x, alvoX, 4.5, dt);
    y = amortecer(y, alvoY, 4.5, dt);
    const sy = Math.round(tela.y);
    if (Math.abs(x - alvoX) < 0.0005) x = alvoX;
    if (Math.abs(y - alvoY) < 0.0005) y = alvoY;
    hero.style.setProperty('--px', x.toFixed(4));
    hero.style.setProperty('--py', y.toFixed(4));
    if (sy !== s) {
      s = sy;
      hero.style.setProperty('--rolagem', String(sy));
      // a saída: ao descer, a figura se desfoca e se apaga (o hero vira a próxima seção)
      hero.style.setProperty('--saida', limitar(sy / (tela.h * 0.85), 0, 1).toFixed(3));
    }
  });
}
