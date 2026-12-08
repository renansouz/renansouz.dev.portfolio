# Renan Souza · Portfólio

Next.js 16.5 · React 19.3 · Tailwind 4 · Motion · Lenis.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # confere tudo e gera a versão final
```

- Intro: aparece só na primeira visita à home. Para ver de novo, abra `/?intro=1`.
- Idiomas: textos em `src/i18n/dictionaries/` (pt, en, es). Português sem prefixo, `/en` e `/es`.
- Projetos: uma pasta por projeto em `public/projects/`. Veja `public/projects/README.md`.
- WhatsApp, e-mail e links: `src/lib/site.ts`.
- Retrato do hero: `public/renan/` (ilustracao, ilustracao-piscando e foto, todos do mesmo tamanho e na mesma pose).
- Trilha da intro: gerada no navegador em `src/lib/sound-engine.ts`. Só toca se a pessoa ligar o som.
