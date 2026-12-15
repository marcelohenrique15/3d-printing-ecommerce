import { setupServer } from 'msw/node'
import { env } from '@/config/env'

/**
 * Servidor MSW dos testes unitários e de integração. Começa SEM handlers:
 * cada teste declara as respostas que precisa com `server.use(...)`.
 * Requisição sem handler faz o teste falhar (onUnhandledRequest: 'error' em setup.ts).
 */
export const server = setupServer()

/** Monta a URL completa da API, igual à usada pelo cliente `http`. */
export const apiUrl = (path: string) => `${env.apiUrl}${path}`
