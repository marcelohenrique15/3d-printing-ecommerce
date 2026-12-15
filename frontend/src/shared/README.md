# shared/

Código **genérico e reutilizável**, que não sabe nada sobre o negócio. Cada arquivo tem seu teste unitário ao lado (`X.test.ts(x)`).

| Pasta         | O que entra                                                     |
| ------------- | --------------------------------------------------------------- |
| `api/`        | Cliente HTTP (`http`). Único lugar do projeto que faz requisição. |
| `components/` | UI genérica: botão, input, modal, spinner...                    |
| `hooks/`      | Hooks genéricos: `useDebounce`, `useMediaQuery`...              |
| `utils/`      | Funções puras: formatar preço, data...                          |

**Não entra aqui:**
- Import de `features/` ou `app/` (o lint bloqueia).
- Regra de negócio ou algo usado por uma única feature — fica dentro da feature.
- Endpoints específicos (ex.: `getProducts`) — ficam no `api.ts` da feature; aqui só o cliente genérico.
