# features/

Uma pasta por feature do produto (ex.: `catalog`, `cart`, `checkout`). Para criar uma: `cp -r template <nome>`.

**Entra aqui:** componentes, hooks, tipos e chamadas de API (`api.ts`) de **uma** funcionalidade específica, com sua regra de negócio, e os testes dela:
- unitário ao lado de cada arquivo (`X.test.ts(x)`);
- integração em `__tests__/<nome>.integration.test.tsx`, usando só o `index.ts`.

Tudo que outra camada precisa usar é exportado pelo `index.ts` da feature.

**Não entra aqui:**
- Import de outra feature (o lint bloqueia), nem nos testes — quem combina features é o `app/`.
- `fetch` direto — use `@/shared/api`.
- `import.meta.env` — use `@/config/env`.
- Código genérico sem regra de negócio, útil para várias features — vai para `shared/`.
- Teste e2e — vai em `frontend/e2e/`.

`template/` é só o modelo (com exemplos dos testes): não use nem importe ele no app.
