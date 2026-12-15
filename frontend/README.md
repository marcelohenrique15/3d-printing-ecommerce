# Frontend

Vite + React + TypeScript.

```bash
cp .env.example .env   # depois preencha TODOS os valores — o .env é obrigatório
npm install
npx playwright install chromium   # só para rodar os testes e2e
npm run dev
```

Antes de cada commit: `npm run verify` (e `npm run test:e2e` se mexeu em fluxo de tela).

Estrutura, regras, testes e convenções: [CLAUDE.md](./CLAUDE.md).
