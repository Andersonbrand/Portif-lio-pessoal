import type { Metadata } from 'next';
import Secao from '@/norte/Secao';
import NorteRuntime from '@/norte/NorteRuntime';
import Projetos from '@/norte/Projetos';
import Exemplos from '@/norte/Exemplos';

export const metadata: Metadata = {
  title: 'Anderson Brandão — Desenvolvedor Full-Stack',
  description: 'Portfólio de Anderson Brandão, desenvolvedor Full-Stack em Guanambi-BA: landing pages, sistemas web e sites responsivos.',
};

export default function HomePage() {
  return (
    <div className="norte">
      <style>{`html{background:#0e0d0c}body{margin:0}html:not(.assentou) *{transition:none!important}`}</style>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <Secao nome="nav" />
      <main id="conteudo">
        <Secao nome="hero" />
        <Secao nome="sobre" />
        <Secao nome="numeros" />
        <Secao nome="experiencia" />
        <Projetos />
        <Secao nome="stack" />
        <Exemplos />
        <Secao nome="contato" />
        <Secao nome="fecho" />
      </main>
      <Secao nome="rodape" />
      <div className="barra"><span className="barra__polegar" /></div>
      <svg className="filtros" width="0" height="0" aria-hidden="true" focusable="false" />
      <NorteRuntime />
    </div>
  );
}
