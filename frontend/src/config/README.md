# config/

Único lugar que lê `import.meta.env`. O resto do código importa `env` de `@/config/env`.
Tudo com prefixo `VITE_` é público (vai para o bundle) — nunca coloque segredos.

Não há valores default: o `.env` é obrigatório (ver CLAUDE.md).
