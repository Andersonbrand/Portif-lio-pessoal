'use client';

import { useEffect } from 'react';
import './styles/site.css';

/** Liga o movimento depois que a página montou e desfaz ao sair.
 *  Os módulos tocam em window/document já na importação, então só entram no navegador (import dinâmico). */
export default function NorteRuntime() {
  useEffect(() => {
    let cancelado = false;
    let modulo: typeof import('./motion/index.js') | null = null;
    import('./motion/index.js').then((m) => {
      if (cancelado) return;
      modulo = m;
      m.iniciarNorte();
    });
    return () => {
      cancelado = true;
      // o strict mode desmonta e monta de novo: só desliga se a página realmente saiu
      setTimeout(() => {
        if (!document.querySelector('.norte')) modulo?.pararNorte();
      }, 0);
    };
  }, []);
  return null;
}
