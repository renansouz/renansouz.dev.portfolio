# Como adicionar um projeto

1. Crie uma pasta aqui com o nome do projeto em minúsculas e com hífen (ex.: `pizzaria-do-ze`). Esse nome vira a URL: `/projetos/pizzaria-do-ze`.
2. Copie um `project.json` de outra pasta e troque os dados.
   - `sector`: a categoria. São poucas e amplas, de propósito: `restaurantes` (restaurantes e bares), `beleza-bem-estar`, `comercio` (lojas e comércio), `apps`, `sistemas-ia` ou `outros`. Nunca o nome exato do negócio. Categoria sem projeto não aparece.
   - `status`: prototipo, no-ar, em-uso, estudo ou **em-breve**.
   - `country`: BR, CA, US, PT… (as bandeiras do topo saem daqui).
   - `url`: o endereço do site no ar. Vira o botão "Abrir o site". (O antigo `links.live` continua valendo.)
   - `links.repo`: o GitHub (opcional).
   - `destaques`: só notas **100** medidas no Lighthouse (ex.: `{"pt": ["Desempenho 100"], "en": ["Performance 100"], "es": ["Rendimiento 100"]}`). Nada de 97–99 nem detalhe de ficha ("3 lojas", "WhatsApp por unidade"). O recado geral (desempenho, acessibilidade, SEO, tecnologia atual) a vitrine já mostra em todo projeto.
   - `stack`, `ods`, `details`, `credit`: opcionais.
   - `vitrine: true` coloca o projeto na vitrine da página inicial.
   - `publicado: false` esconde o projeto do site publicado (lista, vitrine, página, sitemap). Ele continua aparecendo no `npm run dev` para você revisar. Para liberar, apague a linha ou troque para `true`.
   - `summary.en` e `summary.es` são opcionais. Sem eles, o projeto não aparece naquele idioma.
3. Mídias na mesma pasta (todas opcionais; sem elas o site desenha uma tela provisória):
   - `desktop.webp`: print do computador, 1440 px de largura. Basta o topo e mais 2 ou 3 telas: o resto a pessoa vê no app. O topo também é a imagem da abertura em tela cheia, então capriche nele.
   - `mobile.webp`: print do celular, 390 ou 780 px de largura, também curto.
   - `poster.webp`: primeira tela do celular (780 × 1688). É a imagem da abertura no celular em pé.
   - `reel/`: opcional e recomendado. As telas principais em ordem, como um vídeo curto: `reel/desktop-1.webp`, `reel/desktop-2.webp`… (1440 × 900) e `reel/mobile-1.webp`, `reel/mobile-2.webp`… (780 × 1688), com o mesmo número para a mesma tela. Ideal: 4 ou 5 (topo, cardápio/serviços, unidade, como chegar…). Sem a pasta, a vitrine desce o `desktop.webp` inteiro em velocidade constante.
   - `loop.mp4`: opcional, um vídeo de 6 a 10 s do celular (não aparece na vitrine).
4. Rode `npm run build`. Se faltar algum campo, o build para e diz qual.

## Projeto pronto, mas ainda sem deploy

Use `"status": "em-breve"` e não coloque `url`. O site não mostra selo nenhum: o projeto aparece normal, só sem o botão "Abrir o site".

No dia do deploy, basta acrescentar `"url": "https://..."`. O projeto passa a contar como "no ar" e o botão aparece. Não precisa mexer no status nem no código.

## Ramo novo

Some o nome em `SECTORS` (`src/lib/projects.ts`, a ordem ali é a ordem das abas) e o rótulo em `sectors` nos três dicionários (`src/i18n/dictionaries/`).
