
## Ajuste 6
- Carrossel de projetos: só as imagens (lista de textos/links removida). Clique na carta central para abrir.
- "Aplicações na prática": agora só imagens (`public/assets/images/exemplos/*.jpg`, já incluídas no ZIP), com o título "Tecnologia para levar seu negócio mais longe.".
- "Front-End" trocado por "Full-Stack" no título da aba, metadados, Sobre, Experiência, rodapé e loader (artigos do blog mantidos).

## Ajuste 7
- Hero: a palavra "Portfólio" tem a mesma entrada (desfoque + luz → nítida) e saída pela rolagem (desfoca e apaga) da foto.
- Foto: removida a `transition` do transform que atrasava a volta ao topo; agora acompanha a rolagem quadro a quadro.
- Mural: parede em largura total, todas as colunas descem juntas, sem inclinar com o mouse (só a carta sob o cursor reage); imagens carregam direto (eager), funciona no celular.
- Celular: botão "Ver projetos" preso ao pé do hero.

## Ajuste 8
- Mural: colunas com 4 cópias da lista (sem buracos no fluxo); legenda discreta aparece ao passar o mouse na imagem.

## Ajuste 9
- Mural: o alvo do hover (<li>) fica parado e só o cartão interno sobe, o que elimina o tremor.
- Carrossel de projetos: passagem automática ligada por padrão, a cada 3 s (reinicia após navegação manual); pausa e setas continuam.

## Ajuste 10
- Mural: o hover só dispara depois de ~0,12 s com o mouse parado na imagem (passadas rápidas não ligam/desligam o efeito); animação mais suave.
