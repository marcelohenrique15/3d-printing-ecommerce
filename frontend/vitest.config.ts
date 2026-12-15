import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { aliases } from './vite.config.ts'

/**
 * Testes unitários e de integração (Vitest + Testing Library + MSW).
 * Convenções de nome e pasta: ver "Testes" no CLAUDE.md.
 */
export default defineConfig({
  plugins: [react()],
  resolve: { alias: aliases },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    // Valor fixo só para os testes: nenhuma requisição sai de verdade (MSW intercepta tudo).
    env: { VITE_API_URL: 'http://api.test' },
    allowOnly: false,
    // Teste sem nenhum expect() falha.
    expect: { requireAssertions: true },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/**/*.test.{ts,tsx}'],
          exclude: ['src/**/__tests__/**', 'src/**/*.integration.test.{ts,tsx}'],
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['src/**/__tests__/**/*.integration.test.{ts,tsx}'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/__tests__/**',
        'src/tests/**',
        'src/**/index.ts',
        'src/**/types.ts',
        'src/**/*.d.ts',
        'src/app/main.tsx',
      ],
      // Mínimo POR ARQUIVO: todo arquivo novo precisa vir com teste.
      thresholds: { perFile: true, lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
})
