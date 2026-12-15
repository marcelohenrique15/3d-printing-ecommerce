import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const root = fileURLToPath(new URL('.', import.meta.url))
const fromSrc = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url))

/** Aliases do projeto — manter em sincronia com "paths" em tsconfig.app.json. Reusado pelo vitest.config.ts. */
export const aliases = {
  '@/features': fromSrc('features'),
  '@/shared': fromSrc('shared'),
  '@/config': fromSrc('config'),
  '@/tests': fromSrc('tests'),
}

/**
 * O .env é obrigatório: toda variável listada no .env.example precisa estar preenchida,
 * senão `npm run dev` / `npm run build` falham. Não existe valor default.
 */
function assertEnvIsFilled(mode: string) {
  const required = readFileSync(`${root}.env.example`, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split('=')[0]!.trim())

  const env = loadEnv(mode, root, '')
  const missing = required.filter((name) => !env[name]?.trim())

  if (missing.length > 0) {
    throw new Error(
      `\n\nVariáveis de ambiente obrigatórias não preenchidas: ${missing.join(', ')}\n` +
        'Copie o exemplo e preencha cada valor:  cp .env.example .env\n',
    )
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  assertEnvIsFilled(mode)

  return {
    plugins: [react()],
    resolve: { alias: aliases },
  }
})
