# BROC finance

## Uma linha

- **pt:** App web instalável de finanças da casa: anota gastos, contas fixas, receitas e parcelas do cartão e mostra o resumo do mês, para quem mora sozinho ou divide a casa.
- **en:** Installable web app for household finances: records expenses, fixed bills, income and card installments and shows the month summary, for people who live alone or share a home.
- **es:** App web instalable de finanzas del hogar: registra gastos, cuentas fijas, ingresos y cuotas de tarjeta y muestra el resumen del mes, para quien vive solo o comparte la casa.

## Link, ano e situação

- Link: https://broc-bice.vercel.app
- Ano: 2026
- Situação: no ar, em uso inicial pelo autor e pela parceira (confirmar antes de publicar).

## Stack

Next.js 16, React 19, TypeScript, Tailwind 4, Postgres (Neon) com Drizzle ORM, Better Auth, Zod, Vitest e Playwright, hospedado na Vercel.

## Sobre as mídias

- `desktop.png` (1440 px, fullPage) e `mobile.png` (390 px a 2x, fullPage): página inicial em português, gerada com animações desligadas (prefers-reduced-motion), então o celular do topo aparece na tela final do gasto anotado e a seção "Comprou? Anotou." mostra o celular na posição de rolagem do topo da seção.
- `loop.mp4`: 780 x 1688, 30 fps, sem áudio, 9 s. Fluxo: tela inicial, Lançar gasto, digitar 48,90, categoria Alimentação, Anotar gasto, total muda, Resumo do mês, volta à tela inicial pelo crossfade final.
- Todos os dados são fictícios (conta de demonstração local, sem dados reais, chaves ou endereços de painel). Para gravar o fluxo, o aviso "Há pessoas da família sem acesso" da tela inicial foi ocultado.
- `Loop.tsx`: o celular animado da landing em um arquivo só, só React, com estilos inline, 100% do elemento pai e parado com prefers-reduced-motion.
