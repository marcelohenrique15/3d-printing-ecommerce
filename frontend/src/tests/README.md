# tests/

Infraestrutura compartilhada dos testes unitários e de integração. **Não é onde os testes ficam**:
unitários ficam ao lado do arquivo testado (`X.test.tsx`) e os de integração em `features/<x>/__tests__/`.

| Arquivo         | O que é                                                                  |
| --------------- | ------------------------------------------------------------------------ |
| `setup.ts`      | Roda antes de todo teste: liga o MSW e falha o teste se houver requisição sem mock |
| `msw/`          | `server`, `apiUrl(path)`, `http` e `HttpResponse` para simular a API     |
| `render.tsx`    | `renderWithUser(ui)`: renderiza e devolve o `user` (user-event); providers do app entram aqui |

Importe sempre por `@/tests` (ou `@/tests/msw`). Só arquivos `*.test.ts(x)` podem importar daqui — código de produção não.
