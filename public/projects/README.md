# Como adicionar um projeto

1. Crie uma pasta aqui com o nome do projeto em minúsculas e com hífen (ex.: `pizzaria-do-ze`). Esse nome vira a URL: `/projetos/pizzaria-do-ze`.
2. Copie um `project.json` de outra pasta e troque os dados.
   - `sector`: restaurantes, franquias, varejo, saude, servicos, industria, coaching, eventos, turismo, educacao, imobiliario, financas, apps, sistemas-ia, conteudo ou outros. Setor sem projeto não aparece no site.
   - `country`: BR, CA, US, PT… (as bandeiras do topo saem daqui).
   - `links.live`: o endereço do app no ar. Vira o botão "Abrir o site".
   - `links.repo`: o GitHub (opcional).
   - `stack`, `ods`, `details`, `credit`: opcionais.
   - `vitrine: true` coloca o projeto na vitrine da página inicial.
   - `summary.en` e `summary.es` são opcionais. Sem eles, o projeto não aparece naquele idioma.
3. Mídias na mesma pasta (todas opcionais; sem elas o site desenha uma tela provisória):
   - `desktop.webp`: print do computador, 1440 px de largura. Basta o topo e mais 2 ou 3 telas: o resto a pessoa vê no app.
   - `mobile.webp`: print do celular, 390 ou 780 px de largura, também curto.
   - `loop.mp4` + `poster.webp`: opcional, um vídeo de 6 a 10 s do celular.
4. Rode `npm run build`. Se faltar algum campo, o build para e diz qual.
