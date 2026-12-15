# e2e/

Testes end-to-end com Playwright: um arquivo `<fluxo>.spec.ts` por fluxo do usuário (ex.: `checkout.spec.ts`).
O Playwright sobe o app sozinho (`npm run test:e2e`), apontando para uma API que não existe: **todo endpoint usado no fluxo precisa de `api.mock(...)`**, senão o teste falha.

- Importe `test` e `expect` de `./support/fixtures`, nunca direto de `@playwright/test`.
- Helpers e fixtures vão em `support/`; aqui na raiz só entram `*.spec.ts`.
- Nada de `waitForTimeout`: as asserções do Playwright (`toBeVisible`, `toHaveText`...) já esperam.

Primeira vez na máquina: `npx playwright install chromium`.
