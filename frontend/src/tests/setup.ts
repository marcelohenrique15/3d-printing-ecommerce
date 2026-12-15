import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from './msw/server'

/**
 * Nenhum teste acessa rede de verdade: toda requisição sem handler do MSW é registrada
 * e faz o teste falhar no afterEach, mesmo que o código tenha tratado (engolido) o erro.
 */
const unhandledRequests: string[] = []

beforeAll(() =>
  server.listen({
    onUnhandledFrame({ frame, defaults }) {
      const { request } = frame.data as { request?: Request }
      unhandledRequests.push(request ? `${request.method} ${request.url}` : String(frame.protocol))
      defaults.error()
    },
  }),
)

afterEach(() => {
  server.resetHandlers()
  cleanup()

  const requests = unhandledRequests.splice(0)
  if (requests.length > 0) {
    throw new Error(
      `Requisição sem mock do MSW neste teste: ${requests.join(', ')}. ` +
        'Declare a resposta com server.use(http.get(apiUrl(...), ...)).',
    )
  }
})

afterAll(() => server.close())
