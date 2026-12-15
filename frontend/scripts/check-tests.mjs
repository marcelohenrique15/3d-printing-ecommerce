#!/usr/bin/env node
/**
 * Verifica a estrutura de testes (regras em "Testes" no CLAUDE.md):
 *  1. Todo arquivo de código em src/ tem um teste unitário ao lado: X.ts(x) -> X.test.ts(x).
 *  2. Toda feature tem pelo menos um teste de integração em __tests__/*.integration.test.tsx.
 *  3. Teste de integração só em __tests__/ e com sufixo .integration.test; unitário nunca em __tests__/.
 *  4. Teste e2e só em e2e/, com sufixo .spec.ts; nenhum .spec.* dentro de src/.
 */
import { existsSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'src')
const rel = (path) => relative(root, path)

function walk(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })
}

const isCode = (f) => /\.(ts|tsx)$/.test(f)
const isTest = (f) => /\.test\.(ts|tsx)$/.test(f)
const isIntegration = (f) => /\.integration\.test\.(ts|tsx)$/.test(f)
const inTestsDir = (f) => f.split(/[\\/]/).includes('__tests__')

// Arquivos que não exigem teste próprio: só reexportam, só têm tipos, ou são a infraestrutura de testes.
const exempt = (f) =>
  /(^|[\\/])index\.ts$/.test(f) ||
  /(^|[\\/])types\.ts$/.test(f) ||
  /\.d\.ts$/.test(f) ||
  rel(f) === join('src', 'app', 'main.tsx') ||
  rel(f).startsWith(join('src', 'tests'))

const errors = []
const srcFiles = walk(src).filter(isCode)

// 1. Teste unitário ao lado de cada arquivo de código
for (const file of srcFiles) {
  if (isTest(file) || inTestsDir(file) || exempt(file)) continue
  const base = file.replace(/\.(ts|tsx)$/, '')
  if (!existsSync(`${base}.test.ts`) && !existsSync(`${base}.test.tsx`)) {
    errors.push(`Sem teste unitário: ${rel(file)}  ->  crie ${rel(base)}.test.${file.endsWith('x') ? 'tsx' : 'ts'}`)
  }
}

// 2. Teste de integração em toda feature
const featuresDir = join(src, 'features')
const features = existsSync(featuresDir)
  ? readdirSync(featuresDir).filter((name) => statSync(join(featuresDir, name)).isDirectory())
  : []
for (const feature of features) {
  const dir = join(featuresDir, feature)
  const hasCode = walk(dir).some((f) => isCode(f) && !isTest(f))
  if (!hasCode) continue
  const integration = walk(join(dir, '__tests__')).filter(isIntegration)
  if (integration.length === 0) {
    errors.push(`Feature sem teste de integração: ${rel(dir)}  ->  crie ${rel(join(dir, '__tests__', `${feature}.integration.test.tsx`))}`)
  }
}

// 3. Pasta e sufixo corretos para unitário x integração
for (const file of srcFiles) {
  if (isIntegration(file) && !inTestsDir(file)) {
    errors.push(`Teste de integração fora de __tests__/: ${rel(file)}`)
  }
  if (inTestsDir(file) && !isIntegration(file)) {
    errors.push(`Em __tests__/ só entram testes *.integration.test.ts(x): ${rel(file)}`)
  }
  if (/\.spec\.(ts|tsx)$/.test(file)) {
    errors.push(`Arquivo .spec dentro de src/ (e2e vai em e2e/, unitário usa .test): ${rel(file)}`)
  }
}

// 4. e2e: specs só com sufixo .spec.ts; o resto vai em e2e/support/
for (const file of walk(join(root, 'e2e')).filter(isCode)) {
  const inSupport = rel(file).startsWith(join('e2e', 'support'))
  if (!inSupport && !/\.spec\.ts$/.test(file)) {
    errors.push(`Em e2e/ só entram *.spec.ts (helpers vão em e2e/support/): ${rel(file)}`)
  }
}
if (walk(join(root, 'e2e')).filter((f) => /\.spec\.ts$/.test(f)).length === 0) {
  errors.push('Nenhum teste e2e encontrado em e2e/*.spec.ts')
}

if (errors.length > 0) {
  console.error(`\n✖ Estrutura de testes inválida (${errors.length}):\n`)
  for (const error of errors) console.error(`  - ${error}`)
  console.error('\nVeja a seção "Testes" do CLAUDE.md.\n')
  process.exit(1)
}

console.log(`✓ Estrutura de testes ok (${srcFiles.length} arquivos em src/, ${features.length} feature(s)).`)
