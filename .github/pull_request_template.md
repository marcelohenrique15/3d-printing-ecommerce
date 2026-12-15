## O que muda

<!-- Descreva a mudança e o motivo. Referencie a issue/task, se houver. -->

## Como testar

<!-- Passos para validar a mudança. -->

## Testes

<!-- Quais comportamentos os testes novos/alterados cobrem (unitário, integração, e2e). -->

## Checklist

- [ ] Segue o `CLAUDE.md` da parte alterada (estrutura de pastas, regras de import e de testes)?
- [ ] Todo código novo/alterado tem teste no mesmo commit (unitário ao lado, integração em `__tests__/`, e2e para fluxo novo)?
- [ ] Os testes verificam comportamento real e falham se o código quebrar (nada de teste vazio, snapshot ou `.skip`)?
- [ ] Nenhum teste existente foi alterado só para passar?
- [ ] Sem dependência nova? (se tem, foi combinada antes e está justificada acima)
- [ ] Sem segredo no código? (nenhum token, senha ou chave — lembre que `VITE_*` é público)
- [ ] Sem alteração fora do escopo da task (ex.: frontend não mexe em `backend/`)?
- [ ] `npm run verify` e `npm run test:e2e` passando localmente (se mexeu no frontend)?
