import fs from 'node:fs';
import path from 'node:path';

/** Server component: lê o HTML da seção e o entrega pronto (sem hidratar). */
export default function Secao({ nome }: { nome: string }) {
  const html = fs.readFileSync(path.join(process.cwd(), 'src', 'norte', 'sections', `${nome}.html`), 'utf-8');
  return <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />;
}
