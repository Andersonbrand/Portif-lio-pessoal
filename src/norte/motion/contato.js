// Contato: a linha de formulário da Norte (foco, preenchido, erro por campo, enviando, enviado), ligada à rota
// /api/contact do projeto. Escolher o tipo de projeto vai junto na mensagem, e o link do WhatsApp leva o que já foi
// digitado. Campo validado pelo tipo: type="email" confere o e-mail, o resto pede um tamanho mínimo (data-min).
import { vida } from './rolagem.js';

const WHATSAPP = 'https://wa.me/5577999106357';
const email = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function iniciarContato() {
  const form = document.querySelector('[data-contato]');
  if (!form) return;
  const campos = [...form.querySelectorAll('.campo')];
  const botao = form.querySelector('button[type="submit"]');
  const ok = form.querySelector('[data-email-ok]');
  const falha = form.querySelector('[data-falha-envio]');
  const zap = form.querySelector('[data-whatsapp]');
  const sel = form.querySelector('[data-seletor]');
  const tipoAtual = () => sel?.querySelector('[data-valor]')?.textContent || 'Website';

  function checar(campo, mostrar) {
    const input = campo.querySelector('.campo__input');
    const v = input.value.trim();
    const min = Number(input.dataset.min || 2);
    const msg = !v ? input.dataset.vazio : input.type === 'email' ? (email(v) ? '' : input.dataset.ruim) : v.length < min ? input.dataset.ruim : '';
    if (mostrar) {
      campo.classList.toggle('is-erro', !!msg);
      campo.querySelector('.campo__erro').textContent = msg || '';
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    return !msg;
  }

  function atualizarZap() {
    if (!zap) return;
    const nome = form.elements.name.value.trim();
    const msg = form.elements.message.value.trim();
    const texto = `Olá, Anderson! Vim pelo seu portfólio. Tenho um projeto do tipo "${tipoAtual()}"${nome ? ` — meu nome é ${nome}` : ''}.${msg ? `\n\n${msg}` : ''}`;
    zap.href = `${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  }

  campos.forEach(campo => {
    const input = campo.querySelector('.campo__input');
    input.addEventListener('input', () => {
      campo.classList.toggle('is-cheio', input.value.length > 0);
      if (campo.classList.contains('is-erro')) checar(campo, true);
      atualizarZap();
    });
    input.addEventListener('blur', () => { if (input.value) checar(campo, true); });
  });

  // tipo de projeto: um seletor (combobox) no teclado e no toque, com ícone e dica em cada opção
  if (sel) {
    const botao_ = sel.querySelector('.seletor__botao');
    const lista = sel.querySelector('.seletor__lista');
    const ops = [...lista.querySelectorAll('.opcao')];
    let ativa = Math.max(0, ops.findIndex(o => o.getAttribute('aria-selected') === 'true'));
    const abrir = () => { ativa = Math.max(0, ops.findIndex(o => o.getAttribute('aria-selected') === 'true')); sel.classList.add('is-aberto'); botao_.setAttribute('aria-expanded', 'true'); marcar(ativa); };
    const fechar = () => { sel.classList.remove('is-aberto'); botao_.setAttribute('aria-expanded', 'false'); botao_.removeAttribute('aria-activedescendant'); };
    const aberto = () => sel.classList.contains('is-aberto');
    function marcar(i) {
      ativa = (i + ops.length) % ops.length;
      ops.forEach((o, n) => o.classList.toggle('is-ativa', n === ativa));
      botao_.setAttribute('aria-activedescendant', ops[ativa].id);
      ops[ativa].scrollIntoView({ block: 'nearest' });
    }
    function escolher(i) {
      const o = ops[i];
      ops.forEach(x => x.setAttribute('aria-selected', String(x === o)));
      sel.querySelector('[data-valor]').textContent = o.dataset.tipo;
      sel.querySelector('.seletor__botao [data-dica]').textContent = o.dataset.dica;
      sel.querySelector('[data-icone]').innerHTML = o.querySelector('.opcao__icone').innerHTML;
      fechar();
      botao_.focus();
      atualizarZap();
    }
    botao_.addEventListener('click', () => (aberto() ? fechar() : abrir()));
    botao_.addEventListener('keydown', e => {
      if (!aberto()) {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); abrir(); }
        return;
      }
      if (e.key === 'ArrowDown') { e.preventDefault(); marcar(ativa + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(ativa - 1); }
      else if (e.key === 'Home') { e.preventDefault(); marcar(0); }
      else if (e.key === 'End') { e.preventDefault(); marcar(ops.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolher(ativa); }
      else if (e.key === 'Escape') { e.preventDefault(); fechar(); }
      else if (e.key === 'Tab') fechar();
      else if (e.key.length === 1) {
        const k = e.key.toLowerCase();
        const prox = ops.findIndex((o, i) => i > ativa && o.dataset.tipo.toLowerCase().startsWith(k));
        const i = prox >= 0 ? prox : ops.findIndex(o => o.dataset.tipo.toLowerCase().startsWith(k));
        if (i >= 0) marcar(i);
      }
    });
    ops.forEach((o, i) => {
      o.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') marcar(i); });
      o.addEventListener('mousedown', e => e.preventDefault());
      o.addEventListener('click', () => escolher(i));
    });
    // fecha ao clicar/tocar fora
    document.addEventListener('pointerdown', e => { if (aberto() && !sel.contains(e.target)) fechar(); }, { signal: vida.sinal });
  }
  atualizarZap();

  const rotulo = txt => botao.querySelectorAll('.rola__a, .rola__b').forEach(s => { s.textContent = txt; });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (falha) falha.textContent = '';
    let primeiro = null;
    campos.forEach(campo => {
      if (!checar(campo, true)) {
        primeiro = primeiro || campo;
        campo.classList.remove('is-treme');
        void campo.offsetWidth;
        campo.classList.add('is-treme');
      }
    });
    if (primeiro) { primeiro.querySelector('.campo__input').focus(); return; }

    form.classList.add('is-enviando');
    botao.classList.add('is-ocupado');
    rotulo('Enviando…');
    const minimo = new Promise(r => setTimeout(r, 900)); // o "Enviando…" nunca pisca rápido demais
    try {
      const [res] = await Promise.all([
        fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.elements.name.value.trim(),
            email: form.elements.email.value.trim(),
            message: `[Tipo de projeto: ${tipoAtual()}]\n\n${form.elements.message.value.trim()}`,
          }),
        }),
        minimo,
      ]);
      const dados = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(dados.error || 'Falha ao enviar. Tente novamente.');
      form.classList.remove('is-enviando');
      if (ok) ok.textContent = form.elements.email.value.trim();
      form.classList.add('is-enviado');
      // os campos e o botão somem: saem também do Tab e do leitor de tela, e o foco vai para a confirmação
      form.querySelectorAll('.campo, .seletor, button[type="submit"]').forEach(el => { el.inert = true; });
      const confirma = form.querySelector('.linha-form__ok');
      if (confirma) { confirma.tabIndex = -1; confirma.focus(); }
    } catch (erro) {
      form.classList.remove('is-enviando');
      botao.classList.remove('is-ocupado');
      rotulo('Enviar mensagem');
      if (falha) falha.textContent = erro instanceof TypeError ? 'Sem conexão. Tente de novo ou fale pelo WhatsApp.' : erro.message;
    }
  }, { signal: vida.sinal });
}
