import { test as base, expect } from '@playwright/test'
import { E2E_API_URL } from './constants'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type MockApi = {
  /** Define a resposta simulada para `METHOD /path` (o path não inclui a URL base). */
  mock: (method: HttpMethod, path: string, body: unknown, status?: number) => void
}

/**
 * `test` dos e2e. O fixture `api` intercepta TODA requisição para a API:
 * - responde com o que o teste registrou em `api.mock(...)`;
 * - se o app chamar um endpoint sem mock, o teste falha no final.
 */
export const test = base.extend<{ api: MockApi }>({
  api: [
    async ({ page }, provide) => {
      const responses = new Map<string, { status: number; body: unknown }>()
      const unmocked: string[] = []

      await page.route(`${E2E_API_URL}/**`, async (route) => {
        const request = route.request()
        const key = `${request.method()} ${new URL(request.url()).pathname}`
        const response = responses.get(key)
        if (!response) {
          unmocked.push(key)
          return route.fulfill({ status: 501, body: `Sem mock para ${key}` })
        }
        return route.fulfill({ status: response.status, json: response.body })
      })

      await provide({
        mock: (method, path, body, status = 200) => responses.set(`${method} ${path}`, { status, body }),
      })

      expect(unmocked, 'O app chamou endpoints da API sem mock neste teste').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
