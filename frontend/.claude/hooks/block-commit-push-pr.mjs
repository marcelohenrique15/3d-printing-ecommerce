#!/usr/bin/env node
// Hook PreToolUse (Bash): impede o Claude de rodar `git commit`, `git push` e de criar/alterar pull requests.
// Commit, push e PR são sempre feitos pelo desenvolvedor, depois de revisar o diff.
import { readFileSync } from 'node:fs'

let command = ''
try {
  command = JSON.parse(readFileSync(0, 'utf8'))?.tool_input?.command ?? ''
} catch {
  process.exit(0)
}

// O programa só conta em posição de comando: início, depois de ; & | ( nova linha ou aspas (bash -c "...").
// Assim o texto "git commit" dentro de um arquivo/markdown não é bloqueado.
const start = String.raw`(?:^|[;&|(\n"'])\s*(?:\w+=\S*\s+)*(?:\S*\/)?`
const flags = String.raw`(?:\s+-{1,2}\S+(?:\s+[^\s-]\S*)?)*`

const blocked = [
  // git commit / git push (inclui `git -C dir commit`, `git -c k=v push`, `/usr/bin/git push`...)
  { re: new RegExp(`${start}git${flags}\\s+(commit|push)\\b`), what: (m) => `git ${m[1]}` },
  // gh pr <qualquer coisa que não seja leitura>: create, merge, edit, close, review, comment...
  {
    re: new RegExp(`${start}gh${flags}\\s+pr\\s+(?!(?:view|list|status|diff|checks)\\b)(\\S+)`),
    what: (m) => `gh pr ${m[1]}`,
  },
  // gh api em .../pulls (criar/alterar PR pela API)
  { re: new RegExp(`${start}gh${flags}\\s+api\\b[^\\n;&|]*\\bpulls\\b`), what: () => 'gh api .../pulls' },
  // hub pull-request (CLI antiga)
  { re: new RegExp(`${start}hub${flags}\\s+(pull-request)\\b`), what: (m) => `hub ${m[1]}` },
]

for (const { re, what } of blocked) {
  const match = command.match(re)
  if (match) {
    process.stderr.write(
      `Bloqueado: o Claude não pode rodar \`${what(match)}\` neste projeto. ` +
        'Commit, push e pull request são feitos pelo desenvolvedor. Pare aqui, mostre um resumo do que mudou ' +
        'e sugira a mensagem de commit (ou o texto do PR); só continue depois que ele confirmar.\n',
    )
    process.exit(2)
  }
}
