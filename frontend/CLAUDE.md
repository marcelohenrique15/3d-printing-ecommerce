# CLAUDE.md — Frontend

Regras para o Claude (e para quem mais desenvolver) em `frontend/`. Leia antes de qualquer mudança.
Boa parte destas regras é verificada automaticamente (ESLint, `scripts/check-tests.mjs`, cobertura mínima, CI): se `npm run verify` passou, a estrutura foi respeitada.

## Stack e comandos

Vite + React + TypeScript. Testes: Vitest + Testing Library + MSW (unitário e integração) e Playwright (e2e). Rode tudo de dentro de `frontend/`:

| Comando                    | O que faz                                                         |
| -------------------------- | ----------------------------------------------------------------- |
| `npm run dev`              | Sobe a aplicação em modo desenvolvimento (exige `.env` preenchido) |
| `npm run lint`             | ESLint (arquitetura, HTTP/env e qualidade dos testes)             |
| `npm run typecheck`        | `tsc --noEmit` em todo o projeto                                  |
| `npm run test`             | Unitários + integração                                            |
| `npm run test:unit`        | Só unitários                                                      |
| `npm run test:integration` | Só integração                                                     |
| `npm run test:coverage`    | Unitários + integração com cobertura mínima de 80% **por arquivo** |
| `npm run test:e2e`         | E2E com Playwright (sobe o app sozinho, API simulada)             |
| `npm run check:tests`      | Confere se todo arquivo tem teste e se cada teste está na pasta certa |
| `npm run verify`           | `lint` + `typecheck` + `check:tests` + `test:coverage`            |
| `npm run build`            | Build de produção                                                 |

**Antes de dar uma etapa como concluída, `npm run verify` precisa passar** — e `npm run test:e2e` também, se a etapa mexeu em algum fluxo de tela. O CI roda tudo isso em todo PR.

## Fluxo de trabalho: você desenvolve, o desenvolvedor commita

**Você nunca roda `git commit` nem `git push` e nunca cria, edita ou faz merge de pull request** (`gh pr create/merge/edit...`, API ou MCP do GitHub): tudo isso é bloqueado por permissão e por hook (`.claude/settings.json`). Comandos de leitura (`git status`, `git diff`, `git log`, `gh pr view/list/diff/checks`) são liberados. Quando a tarefa terminar, sugira o título e a descrição do PR seguindo `.github/pull_request_template.md`; quem abre é o desenvolvedor.

Trabalhe em etapas pequenas e pare em cada uma:

1. Antes de começar, divida a tarefa em etapas que façam sentido como commits separados (ex.: tipos e `api.ts` → componentes → integração no `app/` → e2e do fluxo) e mostre o plano.
2. Implemente **uma** etapa **junto com os testes dela** (ver "Testes") e rode `npm run verify` (e `npm run test:e2e` se mexeu em fluxo de tela).
3. **Pare** e entregue ao desenvolvedor:
   - um resumo do que mudou e por quê, com a lista de arquivos (código e testes);
   - quais comportamentos os testes cobrem e como você confirmou que eles falham quando o código quebra;
   - o que ele deve conferir no diff;
   - uma sugestão de mensagem de commit no padrão do repo (`feat: ...`, `fix: ...`, `chore: ...`, `doc: ...`, `test: ...`).
4. **Só siga para a próxima etapa depois que o desenvolvedor disser que revisou e commitou.** Se ele pedir ajuste, ajuste antes de seguir.

Nunca acumule várias etapas sem parar para commit, mesmo que a tarefa pareça simples. Código e seus testes entram no **mesmo** commit.

## Estrutura

```
frontend/
├── src/
│   ├── app/                    # Entrada (main.tsx), App, rotas, providers, layout global
│   ├── features/
│   │   ├── template/           # Modelo de feature (com testes) — copie, não use no app
│   │   └── <feature>/          # Uma pasta por feature (catalog, cart, checkout...)
│   │       ├── index.ts        # API pública da feature (a única porta de entrada)
│   │       ├── api.ts          # Chamadas HTTP da feature (usando @/shared/api)
│   │       ├── api.test.ts     # Unitário, ao lado do arquivo testado
│   │       ├── types.ts        # Tipos de domínio da feature
│   │       ├── components/     # Componentes da feature (+ X.test.tsx ao lado de cada um)
│   │       ├── hooks/          # Hooks da feature (+ X.test.ts ao lado de cada um)
│   │       └── __tests__/      # Integração: <feature>.integration.test.tsx
│   ├── shared/                 # Código genérico, sem regra de negócio (+ testes unitários ao lado)
│   │   ├── api/                # Cliente HTTP — o ÚNICO lugar que faz requisição
│   │   ├── components/         # Componentes de UI genéricos (Button, Modal...)
│   │   ├── hooks/              # Hooks genéricos (useDebounce...)
│   │   └── utils/              # Funções puras (formatPrice...)
│   ├── config/                 # Leitura de variáveis de ambiente (env.ts)
│   └── tests/                  # Infra de teste: setup, MSW (server, apiUrl), renderWithUser
├── e2e/                        # Testes e2e (Playwright): <fluxo>.spec.ts
│   └── support/                # Fixtures e helpers do e2e (fixture `api` que simula a API)
└── scripts/check-tests.mjs     # Verificação da estrutura de testes
```

Todo arquivo `.ts`/`.tsx` em `src/` precisa estar dentro de uma dessas pastas — arquivo solto falha no lint.

## Como criar uma feature nova

1. Copie o template: `cp -r src/features/template src/features/<nome-da-feature>` (nome em kebab-case, ex.: `product-detail`).
2. Renomeie tipos, funções, componentes **e testes** (`TemplateItem`, `listTemplateItems`, `TemplatePage`, `template.integration.test.tsx`...) para o domínio da feature. Reescreva os testes para o comportamento real da feature — não deixe teste de exemplo.
3. Exporte no `index.ts` **só** o que o `app/` precisa usar.
4. Use a feature a partir de `src/app/` importando de `@/features/<nome-da-feature>` (nunca de um arquivo interno) e adicione o e2e do fluxo em `e2e/<nome-da-feature>.spec.ts`.

Se algo for útil para mais de uma feature e **não tiver regra de negócio**, vai para `shared/`. Se tiver regra de negócio, fica em uma feature só — pergunte antes de duplicar ou mover.

## Regras de import (verificadas pelo lint)

| De ↓ / Pode importar → | app | a própria feature | outra feature | shared | config | tests (`@/tests`) |
| ---------------------- | --- | ----------------- | ------------- | ------ | ------ | ----------------- |
| `app/`                 | ✅  | —                 | ✅ só `index.ts` | ✅  | ✅     | ❌                |
| `features/<x>/`        | ❌  | ✅                | ❌            | ✅     | ✅     | ❌                |
| `shared/`              | ❌  | —                 | ❌            | ✅     | ✅     | ❌                |
| `config/`              | ❌  | —                 | ❌            | ❌     | ✅     | ❌                |
| `tests/`               | ✅  | —                 | ✅            | ✅     | ✅     | ✅                |
| arquivos `*.test.ts(x)` | o mesmo da pasta onde estão | | | | | ✅         |

- **Uma feature nunca importa outra feature** — nem nos testes. Se duas features precisam conversar, quem compõe é o `app/` (passando dados/callbacks via props), ou o código comum vai para `shared/`.
- **`shared/` nunca importa `features/` nem `app/`.**
- **Código de produção nunca importa `@/tests`**; só arquivos `*.test.ts(x)` importam.
- Aliases: `@/features/...`, `@/shared/...`, `@/config/...`, `@/tests`. Dentro da mesma feature, use import relativo (`./types`).

## Testes

Todo código novo ou alterado vem **com testes no mesmo commit**. Não existe "faço os testes depois".

### Tipos, onde ficam e o que testam

| Tipo           | Onde fica                                              | Nome                              | O que testa |
| -------------- | ------------------------------------------------------ | --------------------------------- | ----------- |
| **Unitário**   | Ao lado do arquivo testado                             | `X.test.ts` / `X.test.tsx`        | Uma unidade isolada (componente, hook, função, `api.ts`). Dependências internas mockadas com `vi.mock` quando preciso; API simulada com MSW. |
| **Integração** | `src/features/<x>/__tests__/`                          | `<x>.integration.test.tsx`        | A feature inteira junta (componente + hook + `api.ts` + cliente `http`), importando **só pelo `index.ts`**, com a API simulada pelo MSW. Sem `vi.mock` de código da feature. |
| **E2E**        | `e2e/`                                                 | `<fluxo>.spec.ts`                 | Um fluxo do usuário no navegador real, pelo app inteiro (rotas, várias features). API simulada pelo fixture `api`. |

### O que é obrigatório (verificado automaticamente)

- **Todo arquivo `.ts`/`.tsx` de `src/` tem teste unitário ao lado** (`npm run check:tests`). Isentos: `index.ts` (só reexporta), `types.ts` (só tipos), `*.d.ts`, `app/main.tsx` e `src/tests/`.
- **Toda feature tem pelo menos um teste de integração** em `__tests__/`.
- **Cobertura mínima de 80% por arquivo** (linhas, branches, funções, statements) — `npm run test:coverage` falha se algum arquivo ficar abaixo.
- **Todo teste tem pelo menos um `expect`** — teste sem asserção falha.
- **Nenhum teste acessa rede de verdade**: requisição sem mock do MSW faz o teste unitário/integração falhar; no e2e, endpoint chamado sem `api.mock(...)` faz o teste falhar.
- **Proibido** (lint): `.only`, `.skip`, `.skipIf`, `.runIf`, `.todo`, `.fixme`, snapshots (`toMatchSnapshot`, `toMatchInlineSnapshot`, `toHaveScreenshot`...) e `page.waitForTimeout` no e2e.
- **Fluxo novo de tela** (rota, página, formulário, carrinho, checkout...) ganha um e2e em `e2e/<fluxo>.spec.ts`.

### O que torna um teste válido (revisado pelo desenvolvedor)

- **Teste comportamento, não implementação**: o que o usuário vê e faz, o que a função devolve, que requisição sai. Não teste estado interno, nome de classe CSS ou chamadas de função privada.
- **Busque elementos como o usuário**: `getByRole`, `getByLabelText`, `getByText`. `data-testid` só em último caso.
- **Cubra o caminho feliz e os de falha**: dados vazios, erro da API (4xx/5xx), carregando, validação de formulário.
- **Asserções específicas**: compare o valor esperado (`toEqual([...])`, `toBe('...')`). Nada de `toBeTruthy()` em algo que sempre existe, nem teste que passa com o código quebrado.
- **Prove que o teste pega o erro**: depois de escrever o teste, quebre de propósito o comportamento testado (ex.: troque a condição, remova a mensagem), rode o teste, confirme que ele **falha**, e desfaça a quebra. Diga ao desenvolvedor o que você quebrou para conferir.
- **Nunca altere um teste existente só para ele passar.** Se um teste quebrou, ou o código está errado, ou o comportamento mudou de propósito — nesse caso explique a mudança ao desenvolvedor antes de alterar o teste.
- **Não baixe a cobertura mínima, não adicione arquivos às exceções e não desligue regras de teste** sem pedir.

### Como escrever cada tipo

- **API simulada (unitário/integração)**: importe de `@/tests` (ou `@/tests/msw`) e declare a resposta no próprio teste:
  ```ts
  server.use(http.get(apiUrl('/products'), () => HttpResponse.json([{ id: '1', name: 'Vaso' }])))
  ```
- **Interação do usuário**: `const { user } = renderWithUser(<Componente />)` e depois `await user.click(...)`, `await user.type(...)`.
- **E2E**: importe `test`/`expect` de `./support/fixtures` (nunca direto de `@playwright/test`) e simule cada endpoint usado no fluxo:
  ```ts
  test('lista produtos', async ({ page, api }) => {
    api.mock('GET', '/products', [{ id: '1', name: 'Vaso' }])
    await page.goto('/')
    await expect(page.getByRole('listitem')).toHaveText(['Vaso'])
  })
  ```
- Exemplos completos dos três tipos: `src/features/template/` (unitário e integração), `src/shared/api/http.test.ts` e `e2e/app.spec.ts`.

## HTTP e variáveis de ambiente

- Requisição HTTP **só** por `@/shared/api` (`http.get`, `http.post`...). `fetch`/`XMLHttpRequest` fora de `src/shared/api/` falha no lint. As chamadas de cada feature ficam no `api.ts` dela.
- `import.meta.env` **só** em `src/config/`. O resto do código importa `env` de `@/config/env`.
- Toda variável com prefixo `VITE_` vai para o bundle e é **pública**. Nunca coloque segredo (token, senha, chave privada) no frontend nem no `.env`.
- **O `.env` é obrigatório e não há valores default.** Toda variável do `.env.example` precisa estar preenchida no `.env`, senão `npm run dev`/`npm run build` falham. Nunca adicione fallback (`?? 'http://...'`) para contornar isso e nunca crie nem edite o `.env` do desenvolvedor: peça para ele preencher. (Os testes usam valores próprios definidos em `vitest.config.ts` e `playwright.config.ts`; não dependem do `.env`.)
- Variável nova: adicione no `.env.example` (sem valor, com comentário de exemplo), em `src/config/vite-env.d.ts` e em `src/config/env.ts` (com `required(...)`), e avise o desenvolvedor para preencher o `.env`.

## Limites

Proibido (bloqueado): `git commit`, `git push` e criar/editar/fazer merge de pull request.

Pergunte antes de:

- **Instalar, remover ou atualizar qualquer dependência** (`npm install ...`), inclusive devDependencies, e antes de baixar navegadores do Playwright (`npx playwright install`).
- **Mexer em qualquer arquivo fora de `frontend/`** (backend, `.github/`, raiz do repo).
- Alterar `eslint.config.js`, `tsconfig*.json`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `scripts/check-tests.mjs`, `src/tests/setup.ts`, `.claude/settings.json` ou as regras deste arquivo.
- Desligar uma regra de lint (`eslint-disable`) ou usar `@ts-ignore`/`@ts-expect-error`/`any` para contornar erro.

## Em caso de dúvida

**Pergunte.** Não adivinhe onde algo deve ficar, não invente endpoint da API, não invente regra de negócio para fazer um teste passar e não crie camada/pasta nova em `src/`. É melhor uma pergunta a mais do que um PR fora do padrão.
