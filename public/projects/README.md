# Como adicionar um projeto

1. Crie uma pasta aqui com o nome do projeto em minúsculas e com hífen (ex.: `pizzaria-do-ze`). Esse nome vira a URL: `/projetos/pizzaria-do-ze`.
2. Copie um `project.json` de outra pasta e troque os dados.
   - `sector`: restaurantes, cafe-bistro, barbearia, academia, pet, franquias, varejo, saude, servicos, industria, coaching, eventos, turismo, educacao, imobiliario, financas, apps, sistemas-ia, conteudo ou outros. Setor sem projeto não aparece no site (nem na vitrine, nem no filtro).
   - `status`: prototipo, no-ar, em-uso, estudo ou **em-breve**.
   - `country`: BR, CA, US, PT… (as bandeiras do topo saem daqui).
   - `url`: o endereço do site no ar. Vira o botão "Abrir o site". (O antigo `links.live` continua valendo.)
   - `links.repo`: o GitHub (opcional).
   - `stack`, `ods`, `details`, `credit`: opcionais.
   - `vitrine: true` coloca o projeto na vitrine da página inicial.
   - `publicado: false` esconde o projeto do site publicado (lista, vitrine, página, sitemap). Ele continua aparecendo no `npm run dev` para você revisar. Para liberar, apague a linha ou troque para `true`.
   - `summary.en` e `summary.es` são opcionais. Sem eles, o projeto não aparece naquele idioma.
3. Mídias na mesma pasta (todas opcionais; sem elas o site desenha uma tela provisória):
   - `desktop.webp`: print do computador, 1440 px de largura. Basta o topo e mais 2 ou 3 telas: o resto a pessoa vê no app. O topo também é a imagem da abertura em tela cheia, então capriche nele.
   - `mobile.webp`: print do celular, 390 ou 780 px de largura, também curto.
   - `poster.webp`: primeira tela do celular (780 × 1688). É a imagem da abertura no celular em pé.
   - `loop.mp4`: opcional, um vídeo de 6 a 10 s do celular.
4. Rode `npm run build`. Se faltar algum campo, o build para e diz qual.

## Projeto pronto, mas ainda sem deploy ("Em breve")

Use `"status": "em-breve"` e não coloque `url`:

- o card ganha o selo "Em breve" (pt/en/es) e abre só a página do case;
- a página do case não mostra o botão "Abrir o site".

No dia do deploy, basta acrescentar `"url": "https://..."`. O projeto passa a contar como "no ar" sozinho e o botão aparece. Não precisa mexer no status nem no código.

```json
{
  "title": "Barbearia do Zé",
  "sector": "barbearia",
  "country": "BR",
  "city": "Rio de Janeiro",
  "year": 2026,
  "status": "em-breve",
  "kind": "cliente",
  "order": 1,
  "vitrine": true,
  "theme": { "bg": "#111111", "fg": "#F4F1EA", "accent": "#C8A24A" },
  "summary": { "pt": "…", "en": "…", "es": "…" }
}
```

## Ramo novo

Some o nome em `SECTORS` (`src/lib/projects.ts`, a ordem ali é a ordem das abas) e o rótulo em `sectors` nos três dicionários (`src/i18n/dictionaries/`).
