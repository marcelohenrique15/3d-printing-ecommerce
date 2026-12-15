import js from '@eslint/js'
import boundaries from 'eslint-plugin-boundaries'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

/**
 * Regras de arquitetura (ver CLAUDE.md). Resumo:
 *  - app       -> app, features (só pelo index.ts), shared, config
 *  - feature   -> a PRÓPRIA feature, shared, config   (nunca outra feature)
 *  - shared    -> shared, config                      (nunca features nem app)
 *  - config    -> config
 *  - tests     -> qualquer camada
 *  - arquivos *.test.ts(x) -> o que a camada deles pode importar + src/tests (@/tests)
 * Tudo que não estiver explicitamente permitido é bloqueado.
 */
const architecture = {
  files: ['src/**/*.{ts,tsx}'],
  plugins: { boundaries },
  settings: {
    'import/resolver': {
      typescript: { project: './tsconfig.app.json' },
      node: true,
    },
    'boundaries/include': ['src/**/*'],
    'boundaries/elements': [
      { type: 'app', pattern: 'src/app' },
      { type: 'feature', pattern: 'src/features/*', capture: ['feature'] },
      { type: 'shared', pattern: 'src/shared/*', capture: ['module'] },
      { type: 'config', pattern: 'src/config' },
      { type: 'tests', pattern: 'src/tests' },
    ],
    'boundaries/files': [{ category: 'test', pattern: '**/*.test.{ts,tsx}' }],
  },
  rules: {
    // Todo arquivo .ts/.tsx em src/ precisa pertencer a uma das camadas acima.
    'boundaries/no-unknown-files': 'error',
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        policies: [
          {
            from: { element: { type: 'app' } },
            allow: { to: { element: { types: ['app', 'shared', 'config'] } } },
          },
          {
            from: { element: { type: 'app' } },
            allow: { to: { element: { type: 'feature', internalPath: 'index.ts' } } },
          },
          {
            from: { element: { type: 'feature' } },
            allow: {
              to: {
                element: {
                  type: 'feature',
                  captured: { feature: '{{ from.element.captured.feature }}' },
                },
              },
            },
          },
          {
            from: { element: { type: 'feature' } },
            allow: { to: { element: { types: ['shared', 'config'] } } },
          },
          {
            from: { element: { type: 'shared' } },
            allow: { to: { element: { types: ['shared', 'config'] } } },
          },
          { from: { element: { type: 'config' } }, allow: { to: { element: { type: 'config' } } } },
          {
            from: { element: { type: 'tests' } },
            allow: { to: { element: { types: ['app', 'feature', 'shared', 'config', 'tests'] } } },
          },
          { from: { file: { categories: 'test' } }, allow: { to: { element: { type: 'tests' } } } },
        ],
      },
    ],
  },
}

/** HTTP só passa por src/shared/api; variáveis de ambiente só são lidas em src/config. */
const httpAndEnvRules = {
  files: ['src/**/*.{ts,tsx}'],
  ignores: ['src/shared/api/**'],
  rules: {
    'no-restricted-globals': [
      'error',
      { name: 'fetch', message: 'Requisições HTTP só via @/shared/api.' },
      { name: 'XMLHttpRequest', message: 'Requisições HTTP só via @/shared/api.' },
    ],
    'no-restricted-properties': [
      'error',
      { object: 'window', property: 'fetch', message: 'Requisições HTTP só via @/shared/api.' },
      { object: 'globalThis', property: 'fetch', message: 'Requisições HTTP só via @/shared/api.' },
    ],
  },
}

const envOnlyInConfigSyntax = {
  selector: "MemberExpression[object.type='MetaProperty'][property.name='env']",
  message: 'Leia variáveis de ambiente só em src/config (importe de @/config/env).',
}

/** Qualidade dos testes: nada de pular teste, focar teste ou trocar asserção por snapshot. */
const testQualitySyntax = [
  {
    selector: 'CallExpression > MemberExpression.callee[property.name=/^(only|skip|skipIf|runIf|todo|fixme)$/]',
    message: 'Não use .only/.skip/.todo/.fixme: todo teste roda sempre. Se o teste falha, corrija o código ou o teste.',
  },
  {
    selector: 'MemberExpression[property.name=/^(toMatchSnapshot|toMatchInlineSnapshot|toThrowErrorMatchingSnapshot|toThrowErrorMatchingInlineSnapshot|toHaveScreenshot)$/]',
    message: 'Snapshot não é asserção válida neste projeto: verifique o comportamento explicitamente.',
  },
]

const srcTestFiles = ['src/**/*.test.{ts,tsx}']

const syntaxRules = [
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/config/**', ...srcTestFiles],
    rules: { 'no-restricted-syntax': ['error', envOnlyInConfigSyntax] },
  },
  {
    files: srcTestFiles,
    ignores: ['src/config/**'],
    rules: { 'no-restricted-syntax': ['error', envOnlyInConfigSyntax, ...testQualitySyntax] },
  },
  {
    files: ['src/config/**/*.test.{ts,tsx}'],
    rules: { 'no-restricted-syntax': ['error', ...testQualitySyntax] },
  },
  {
    files: ['e2e/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...testQualitySyntax,
        {
          selector: "MemberExpression[property.name='waitForTimeout']",
          message: 'Não use espera fixa: use as asserções do Playwright (expect(...).toBeVisible()), que já aguardam.',
        },
      ],
    },
  },
]

export default defineConfig([
  globalIgnores(['dist', 'node_modules', 'coverage', 'playwright-report', 'test-results']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { ecmaVersion: 2023, globals: globals.node },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat['recommended-latest'], reactRefresh.configs.vite],
    languageOptions: { globals: globals.browser },
  },
  architecture,
  httpAndEnvRules,
  ...syntaxRules,
])
