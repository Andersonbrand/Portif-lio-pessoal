'use client';

import React, { useEffect, useRef } from 'react';

interface Exemplo { imagem: string; alt: string }

/* seis imagens que representam o que eu desenvolvo; só imagem, sem texto */
const exemplos: Exemplo[] = [
  { imagem: '/assets/images/exemplos/landing-pages.jpg', alt: 'Landing pages' },
  { imagem: '/assets/images/exemplos/sistemas-web.jpg', alt: 'Sistemas web' },
  { imagem: '/assets/images/exemplos/supabase.jpg', alt: 'Integração com Supabase' },
  { imagem: '/assets/images/exemplos/ecommerce.jpg', alt: 'E-commerce' },
  { imagem: '/assets/images/exemplos/interfaces.jpg', alt: 'Interfaces' },
  { imagem: '/assets/images/exemplos/otimizacao.jpg', alt: 'Otimização de sites' },
];

/* cinco colunas, cada uma com as telas em outra ordem; sobem e descem em velocidades diferentes */
const colunas = [0, 1, 2, 3, 4].map((c) => {
  return exemplos.map((_, i) => exemplos[(i + c * 2) % exemplos.length]);
});

function Carta({ e, oculto }: { e: Exemplo; oculto?: boolean }) {
  return (
    <li className="mural__carta" aria-hidden={oculto ? true : undefined}>
      <div className="mural__tela">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={e.imagem} alt={oculto ? '' : e.alt} loading="lazy" draggable={false}
          onError={(ev) => { (ev.currentTarget.parentElement as HTMLElement).classList.add('sem-img'); }} />
      </div>
    </li>
  );
}

export default function Exemplos() {
  const plano = useRef<HTMLDivElement>(null);
  const palco = useRef<HTMLDivElement>(null);

  // o mural inteiro se inclina um pouco conforme o mouse (só mouse; no toque fica parado)
  useEffect(() => {
    const el = plano.current;
    const host = palco.current;
    if (!el || !host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let alvoX = 0, alvoY = 0, x = 0, y = 0, raf = 0, visivel = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = host.getBoundingClientRect();
      alvoX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      alvoY = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    };
    const sai = () => { alvoX = alvoY = 0; };
    const laco = () => {
      x += (alvoX - x) * 0.06;
      y += (alvoY - y) * 0.06;
      el.style.setProperty('--mx', x.toFixed(3));
      el.style.setProperty('--my', y.toFixed(3));
      if (visivel) raf = requestAnimationFrame(laco);
    };
    const io = new IntersectionObserver(([en]) => {
      visivel = en.isIntersecting;
      cancelAnimationFrame(raf);
      if (visivel) raf = requestAnimationFrame(laco);
    });
    io.observe(host);
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerleave', sai);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', sai);
    };
  }, []);

  return (
    <section className="exemplos" id="exemplos" data-secao="exemplos">
      <div className="topo" data-revela>
        <h2 className="titulo">
          <span className="linha"><span>Tecnologia para</span></span>
          <span className="linha"><span>levar seu negócio</span></span>
          <span className="linha"><span>mais longe.</span></span>
        </h2>
      </div>

      <div className="mural" ref={palco}>
        <div className="mural__plano" ref={plano}>
          {colunas.map((col, c) => (
            <ul key={c} className={`mural__coluna${c % 2 ? ' mural__coluna--sobe' : ''}`} style={{ '--c': c } as React.CSSProperties} aria-label={c === 0 ? 'Exemplos de aplicações desenvolvidas' : undefined} aria-hidden={c === 0 ? undefined : true}>
              {col.map((e, i) => <Carta key={i} e={e} oculto={c !== 0} />)}
              {col.map((e, i) => <Carta key={'d' + i} e={e} oculto />)}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
