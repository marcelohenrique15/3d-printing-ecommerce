# app/

Casca da aplicação: o ponto de entrada (`main.tsx`), o componente `App`, e no futuro rotas, providers (tema, query client, auth) e layout global.

**Entra aqui:** composição das features — é o único lugar que pode importar várias features e ligar uma à outra (via props/rotas). Cada arquivo tem teste unitário ao lado (exceto `main.tsx`); os fluxos que passam por várias telas são cobertos pelo e2e em `frontend/e2e/`.

**Não entra aqui:**
- Regra de negócio ou componentes de uma funcionalidade — vão para `features/<nome>/`.
- Import de arquivo interno de feature: use só `@/features/<nome>` (o `index.ts`); o lint bloqueia o resto.
- `fetch` direto — use `@/shared/api` (ou a função de `api.ts` exportada pela feature).
