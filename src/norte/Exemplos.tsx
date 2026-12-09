'use client';

import React from 'react';

interface Exemplo { imagem: string; alt: string; texto: string }

/* seis imagens que representam o que eu desenvolvo; só imagem, sem texto */
const exemplos: Exemplo[] = [
  { imagem: '/assets/images/exemplos/landing-pages.jpg', alt: 'Landing pages', texto: 'Páginas rápidas e focadas em conversão.' },
  { imagem: '/assets/images/exemplos/sistemas-web.jpg', alt: 'Sistemas web', texto: 'Painéis de gestão com login e rotinas do dia a dia.' },
  { imagem: '/assets/images/exemplos/supabase.jpg', alt: 'Integração com Supabase', texto: 'Banco de dados, autenticação e arquivos na nuvem.' },
  { imagem: '/assets/images/exemplos/ecommerce.jpg', alt: 'E-commerce', texto: 'Lojas e catálogos pensados para compras online.' },
  { imagem: '/assets/images/exemplos/interfaces.jpg', alt: 'Interfaces', texto: 'UI/UX: telas claras, desenhadas antes de codar.' },
  { imagem: '/assets/images/exemplos/otimizacao.jpg', alt: 'Otimização de sites', texto: 'SEO, desempenho e métricas para crescer.' },
];

/* sete colunas, cada uma começa numa imagem diferente; todas descem no mesmo sentido */
const colunas = [0, 1, 2, 3, 4, 5, 6].map((c) =>
  exemplos.map((_, i) => exemplos[(i + c * 2 + Math.floor(c / 3)) % exemplos.length])
);

function Carta({ e, oculto }: { e: Exemplo; oculto?: boolean }) {
  return (
    <li className="mural__carta" aria-hidden={oculto ? true : undefined}>
      <div className="mural__cartao">
      <div className="mural__tela">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={e.imagem} alt={oculto ? '' : e.alt} loading="eager" decoding="async" draggable={false}
          onError={(ev) => { (ev.currentTarget.parentElement as HTMLElement).classList.add('sem-img'); }} />
        <p className="mural__nota"><b>{e.alt}</b><span>{e.texto}</span></p>
      </div>
      </div>
    </li>
  );
}

export default function Exemplos() {
  return (
    <section className="exemplos" id="exemplos" data-secao="exemplos">
      <div className="topo" data-revela>
        <h2 className="titulo">
          <span className="linha"><span>Tecnologia para</span></span>
          <span className="linha"><span>levar seu negócio</span></span>
          <span className="linha"><span>mais longe.</span></span>
        </h2>
      </div>

      <div className="mural">
        <div className="mural__plano">
          {colunas.map((col, c) => (
            <ul key={c} className="mural__coluna" style={{ '--c': c } as React.CSSProperties} aria-label={c === 0 ? 'Exemplos de aplicações desenvolvidas' : undefined} aria-hidden={c === 0 ? undefined : true}>
              {col.map((e, i) => <Carta key={i} e={e} oculto={c !== 0} />)}
              {[1, 2, 3].map((k) => col.map((e, i) => <Carta key={`d${k}-${i}`} e={e} oculto />))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
