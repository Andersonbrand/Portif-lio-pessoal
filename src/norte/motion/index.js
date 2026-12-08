// Ordem de inicialização do site (o equivalente do main.js da Norte). Roda uma vez, no navegador, depois que o
// HTML das seções já está na página (src/norte/Norte.tsx chama iniciarNorte() no useEffect).
//   1. monta os textos que rolam, as linhas e o formulário; mede a página
//   2. o hero entra quando as fontes chegam: a palavra, as linhas, os botões, a foto e os pontos acesos
//   3. a cada quadro: o Lenis, a paralaxe do retrato
// Cada módulo confere se a seção dele existe: tirar uma seção do HTML não quebra nada.
import { tela, ligar, parar, reduzido, vida } from './rolagem.js';
import { medirTudo } from './layout.js';
import { prepararLinhas, revelar } from './revelar.js';
import { iniciarNav } from './nav.js';
import { iniciarBarra } from './barra.js';
import { iniciarToque, montarRola } from './toque.js';
import { iniciarContato } from './contato.js';
import { iniciarGrade } from './grade.js';
import { iniciarNumeros } from './numeros.js';
import { iniciarRetrato } from './retrato.js';

const CLASSES = ['norte-ativo', 'reduzido', 'is-carregado', 'assentou', 'is-scrolling', 'menu-aberto'];
let ligado = false;

export function iniciarNorte() {
  if (ligado) return;
  ligado = true;
  const html = document.documentElement;
  ligar();
  html.classList.add('norte-ativo');
  // ?tema=azul ou ?tema=verde: troca a luz da página inteira (só para experimentar; a cor padrão é a de tokens.css)
  const tema = new URLSearchParams(location.search).get('tema');
  if (tema === 'azul' || tema === 'verde') html.dataset.tema = tema;
  if (reduzido) html.classList.add('reduzido');

  montarRola();
  prepararLinhas();
  iniciarContato();
  iniciarGrade();
  iniciarRetrato();
  medirTudo();
  // nada transiciona no primeiro quadro (a trava inline do <head>): libera depois de dois quadros
  requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('assentou')));

  // o hero entra quando as fontes chegam (a página não espera nada além delas)
  let entrou = false;
  const entrar = () => {
    if (entrou) return;
    entrou = true;
    html.classList.add('is-carregado');
    document.querySelector('.hero')?.classList.add('is-visivel');
  };
  document.fonts.ready.then(() => requestAnimationFrame(entrar));
  setTimeout(entrar, 2500);
  document.fonts.ready.then(() => medirTudo());

  let timer = 0;
  let ultimaLargura = tela.w;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      // no celular a barra do navegador muda a altura ao rolar: só remede a página se a largura mudou
      const mudou = window.innerWidth !== ultimaLargura;
      ultimaLargura = window.innerWidth;
      if (mudou || !tela.celular) medirTudo();
      else tela.h = window.innerHeight;
    }, 120);
  }, { signal: vida.sinal });

  iniciarNav();
  iniciarBarra();
  iniciarToque();
  iniciarNumeros();
  revelar();
}

/** desfaz tudo (ao sair da página no Next): laço, Lenis, ouvintes e classes do <html> */
export function pararNorte() {
  if (!ligado) return;
  ligado = false;
  parar();
  document.documentElement.classList.remove(...CLASSES);
  delete document.documentElement.dataset.tema;
  document.documentElement.style.removeProperty('--barra');
}
