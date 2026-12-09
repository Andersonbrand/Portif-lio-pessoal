'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

interface Slide { image: string; title: string; description: string; redacted?: boolean }
interface Projeto {
  nome: string; spec: string; tags: string; imagem: string;
  url?: string; telas?: Slide[]; restrito?: boolean;
}

const logiflow: Slide[] = [
  { image: '/assets/images/carousel/lf-login.jpg', title: 'Acesso restrito', description: 'Autenticação por e-mail e senha, com área exclusiva para administradores e equipe operacional da transportadora.' },
  { image: '/assets/images/carousel/lf-dashboard.jpg', title: 'Dashboard em tempo real', description: 'Visão geral de romaneios ativos, utilização da frota e peso despachado no dia, consolidando os indicadores operacionais em um só lugar.', redacted: true },
  { image: '/assets/images/carousel/lf-veiculos.jpg', title: 'Gestão de frota', description: 'Cadastro completo de veículos e carretas, com capacidade de carga, consumo médio e status de cada unidade.', redacted: true },
  { image: '/assets/images/carousel/lf-financeiro.jpg', title: 'Módulo financeiro', description: 'Acompanhamento de volume carregado e frete total por origem, dando suporte à análise de custos de cada rota.', redacted: true },
  { image: '/assets/images/carousel/lf-mapa-vendas.jpg', title: 'Mapa de vendas', description: 'Visualização geográfica do volume de vendas por cidade atendida, facilitando a leitura da operação em escala regional.' },
];
const grupoHc: Slide[] = [
  { image: '/assets/images/carousel/ec-home.jpg', title: 'Página inicial', description: 'Apresentação das marcas do grupo com chamadas diretas para catálogo de produtos e solicitação de orçamento.' },
  { image: '/assets/images/carousel/ec-categorias.jpg', title: 'Catálogo por empresa', description: 'Navegação por categorias, com o portfólio de produtos organizado por cada empresa do grupo.' },
  { image: '/assets/images/carousel/ec-produtos.jpg', title: 'Listagem de produtos', description: 'Busca e filtro de produtos com imagens, pensados para facilitar a navegação em um catálogo extenso.' },
  { image: '/assets/images/carousel/ec-orcamento.jpg', title: 'Formulário de orçamento', description: 'Solicitação de orçamento sem compromisso diretamente pelo site, com envio dos dados de contato do cliente.', redacted: true },
  { image: '/assets/images/carousel/ec-login.jpg', title: 'Área do cliente', description: 'Login para acompanhamento de pedidos e histórico de compras na loja.', redacted: true },
];

const projetos: Projeto[] = [
  { nome: 'LogiFlow', spec: 'Gestão logística para uma transportadora: romaneios, checklist de motoristas e carretas. Acesso restrito, demonstração sob solicitação.', tags: 'React · Supabase', imagem: '/assets/images/projects/logiflow.jpg', telas: logiflow, restrito: true },
  { nome: 'Grupo HC — Comercial Araguaia', spec: 'Site institucional e catálogo para um grupo de materiais de construção e aço em Guanambi-BA, com formulário de orçamento.', tags: 'Next.js · E-commerce', imagem: '/assets/images/projects/grupo-hc.jpg', telas: grupoHc },
  { nome: 'Users Registration', spec: 'Cadastro de usuários em React, com formulário e validação de dados.', tags: 'React', imagem: '/assets/images/projects/users-registration.jpg', url: 'https://spiffy-empanada-9d19b9.netlify.app/' },
  { nome: 'Easy Shopping', spec: 'Landing page para um conceito de compras via mobile, responsiva e focada em conversão.', tags: 'Landing page', imagem: '/assets/images/projects/easy-shopping.jpg', url: 'https://div-shopping.netlify.app/' },
  { nome: 'Conversor de Moedas', spec: 'Conversor entre Real, Dólar, Euro e Bitcoin com atualização dinâmica de valores.', tags: 'JavaScript', imagem: '/assets/images/projects/currency-converter.jpg', url: 'https://devconvertmoney.netlify.app/' },
  { nome: 'Menu Digital', spec: 'Cardápio digital com filtro por categorias para consumo em restaurantes.', tags: 'JavaScript', imagem: '/assets/images/projects/menu.jpg', url: 'https://projeto-dev-menu.vercel.app/' },
  { nome: 'Previsão do Tempo', spec: 'App de previsão do tempo consumindo a API pública do OpenWeather.', tags: 'JavaScript · API', imagem: '/assets/images/projects/weather.jpg', url: 'https://strong-piroshki-28f09b.netlify.app/' },
];


function Telas({ projeto, onFechar }: { projeto: Projeto; onFechar: () => void }) {
  const slides = projeto.telas!;
  const [i, setI] = useState(0);
  const [pausado, setPausado] = useState(false);
  const toque = useRef<number | null>(null);
  const botaoFechar = useRef<HTMLButtonElement>(null);
  const ir = useCallback((n: number) => setI(((n % slides.length) + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (pausado) return;
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [pausado, slides.length]);

  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    botaoFechar.current?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar();
      if (e.key === 'ArrowRight') { setPausado(true); setI((x) => (x + 1) % slides.length); }
      if (e.key === 'ArrowLeft') { setPausado(true); setI((x) => (x - 1 + slides.length) % slides.length); }
    };
    window.addEventListener('keydown', tecla);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.dispatchEvent(new CustomEvent('norte:modal', { detail: true }));
    return () => {
      window.removeEventListener('keydown', tecla);
      document.body.style.overflow = overflow;
      window.dispatchEvent(new CustomEvent('norte:modal', { detail: false }));
      antes?.focus?.();
    };
  }, [onFechar, slides.length]);

  const s = slides[i];
  return (
    <div className="telas" role="dialog" aria-modal="true" aria-label={`Capturas de tela — ${projeto.nome}`} data-lenis-prevent>
      <div className="telas__fundo" onClick={onFechar} />
      <div
        className="telas__caixa"
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => setPausado(false)}
        onTouchStart={(e) => { toque.current = e.touches[0].clientX; setPausado(true); }}
        onTouchEnd={(e) => {
          if (toque.current === null) return;
          const dx = e.changedTouches[0].clientX - toque.current;
          if (dx > 50) ir(i - 1); else if (dx < -50) ir(i + 1);
          toque.current = null;
        }}>
        <header className="telas__topo">
          <p className="telas__nome">{projeto.nome}</p>
          <p className="telas__conta">{i + 1} / {slides.length}</p>
          <button ref={botaoFechar} className="telas__fechar" onClick={onFechar} aria-label="Fechar">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" /></svg>
          </button>
        </header>
        <div className="telas__palco">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={s.image} src={s.image} alt={s.title} className="telas__img" />
          {s.redacted && <p className="telas__selo">Dados sensíveis borrados</p>}
          <button className="telas__nav telas__nav--ant" aria-label="Imagem anterior" onClick={() => { setPausado(true); ir(i - 1); }}>
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
          </button>
          <button className="telas__nav telas__nav--prox" aria-label="Próxima imagem" onClick={() => { setPausado(true); ir(i + 1); }}>
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
          </button>
        </div>
        <div className="telas__legenda">
          <h4 className="telas__titulo">{s.title}</h4>
          <p className="telas__texto">{s.description}</p>
          <div className="telas__pontos">
            {slides.map((x, n) => (
              <button key={x.image} aria-label={`Ir para imagem ${n + 1}`} aria-current={n === i} className={n === i ? 'is-ativo' : ''} onClick={() => { setPausado(true); ir(n); }}>
                <span />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Projetos() {
  const [aberto, setAberto] = useState<Projeto | null>(null);
  const fechar = useCallback(() => setAberto(null), []);

  // carrossel 3D (cartas)
  const n = projetos.length;
  const [idx, setIdx] = useState(0);
  const [auto, setAuto] = useState(true);
  const arrasto = useRef<{ x: number; mexeu: boolean } | null>(null);
  const ir = useCallback((i: number) => setIdx(((i % n) + n) % n), [n]);
  const abrir = (p: Projeto) => {
    if (p.telas) setAberto(p);
    else if (p.url) window.open(p.url, '_blank', 'noopener,noreferrer');
  };
  const dist = (i: number) => {
    const meio = Math.floor(n / 2);
    return ((i - idx + n + meio) % n) - meio; // -3..3 com 7 projetos
  };
  useEffect(() => {
    if (!auto || aberto) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setIdx((x) => (x + 1) % n), 3000);
    return () => clearInterval(t);
  }, [auto, aberto, n, idx]);
  const atual = projetos[idx];

  return (
    <section className="projetos" id="projetos" data-secao="projetos">
      <div className="topo" data-revela>
        <h2 className="titulo">
          <span className="linha"><span>Trabalhos</span></span>
          <span className="linha"><span>selecionados.</span></span>
        </h2>
        <a className="link" href="https://github.com/Andersonbrand" target="_blank" rel="noopener noreferrer">Ver todos no GitHub</a>
      </div>

      <div
        className="fluxo"
        role="group"
        aria-roledescription="carrossel"
        aria-label="Projetos em destaque"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); setAuto(false); ir(idx + 1); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); setAuto(false); ir(idx - 1); }
        }}>
        <div
          className="fluxo__palco"
          onPointerDown={(e) => { arrasto.current = { x: e.clientX, mexeu: false }; }}
          onPointerMove={(e) => {
            const a = arrasto.current;
            if (a && Math.abs(e.clientX - a.x) > 8) a.mexeu = true;
          }}
          onPointerUp={(e) => {
            const a = arrasto.current;
            if (!a) return;
            const dx = e.clientX - a.x;
            if (Math.abs(dx) > 50) { setAuto(false); ir(idx + (dx < 0 ? 1 : -1)); }
          }}
          onPointerCancel={() => { arrasto.current = null; }}
          onPointerLeave={() => { if (arrasto.current && !arrasto.current.mexeu) arrasto.current = null; }}>
          {projetos.map((p, i) => {
            const d = dist(i);
            const ad = Math.abs(d);
            return (
              <button
                key={p.nome}
                type="button"
                className={`carta${d === 0 ? ' is-centro' : ''}${ad > 2 ? ' is-longe' : ''}`}
                style={{ '--d': d, '--ad': ad } as React.CSSProperties}
                tabIndex={d === 0 ? 0 : -1}
                aria-hidden={ad > 2 ? true : undefined}
                aria-label={d === 0 ? `${p.nome}: ${p.telas ? 'ver telas' : 'abrir site'}` : `Ir para ${p.nome}`}
                onClick={() => {
                  if (arrasto.current?.mexeu) { arrasto.current = null; return; }
                  arrasto.current = null;
                  if (d === 0) abrir(p); else { setAuto(false); setIdx(i); }
                }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.imagem} alt="" draggable={false} loading={ad > 1 ? 'lazy' : 'eager'} onError={(e) => { (e.currentTarget.parentElement as HTMLElement).classList.add('sem-img'); }} />
              </button>
            );
          })}
        </div>

        <div className="fluxo__controles">
          <button type="button" aria-label="Projeto anterior" onClick={() => { setAuto(false); ir(idx - 1); }}>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
          </button>
          <button type="button" className="fluxo__play" aria-label={auto ? 'Pausar passagem automática' : 'Passar automaticamente'} aria-pressed={auto} onClick={() => setAuto((a) => !a)}>
            {auto ? (
              <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M4 3h3v10H4zM9 3h3v10H9z" /></svg>
            ) : (
              <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" /></svg>
            )}
          </button>
          <button type="button" aria-label="Próximo projeto" onClick={() => { setAuto(false); ir(idx + 1); }}>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
          </button>
        </div>
      </div>

      {aberto && <Telas projeto={aberto} onFechar={fechar} />}
    </section>
  );
}
