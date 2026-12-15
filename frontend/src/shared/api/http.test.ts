import { describe, expect, it } from 'vitest'
import { apiUrl, http as mswHttp, HttpResponse, server } from '@/tests/msw'
import { http, HttpError } from './http'

describe('http', () => {
  it('GET devolve o JSON da resposta', async () => {
    server.use(mswHttp.get(apiUrl('/items'), () => HttpResponse.json({ ok: true })))

    await expect(http.get('/items')).resolves.toEqual({ ok: true })
  })

  it('devolve texto quando a resposta não é JSON', async () => {
    server.use(mswHttp.get(apiUrl('/health'), () => HttpResponse.text('pong')))

    await expect(http.get('/health')).resolves.toBe('pong')
  })

  it.each(['post', 'put', 'patch'] as const)('%s envia o corpo como JSON', async (method) => {
    let received: { contentType: string | null; body: unknown } | undefined
    server.use(
      mswHttp[method](apiUrl('/items'), async ({ request }) => {
        received = { contentType: request.headers.get('Content-Type'), body: await request.json() }
        return HttpResponse.json({ id: '1' }, { status: 201 })
      }),
    )

    await expect(http[method]('/items', { name: 'Vaso' })).resolves.toEqual({ id: '1' })
    expect(received).toEqual({ contentType: 'application/json', body: { name: 'Vaso' } })
  })

  it('DELETE não envia corpo nem Content-Type', async () => {
    let contentType: string | null = 'não chamado'
    server.use(
      mswHttp.delete(apiUrl('/items/1'), ({ request }) => {
        contentType = request.headers.get('Content-Type')
        return new HttpResponse(null, { status: 204 })
      }),
    )

    await http.delete('/items/1')
    expect(contentType).toBeNull()
  })

  it('mantém headers extras passados nas opções', async () => {
    let auth: string | null = null
    server.use(
      mswHttp.get(apiUrl('/me'), ({ request }) => {
        auth = request.headers.get('Authorization')
        return HttpResponse.json({})
      }),
    )

    await http.get('/me', { headers: { Authorization: 'Bearer abc' } })
    expect(auth).toBe('Bearer abc')
  })

  it('lança HttpError com status e corpo quando a resposta não é ok', async () => {
    server.use(mswHttp.get(apiUrl('/items'), () => HttpResponse.json({ detail: 'não encontrado' }, { status: 404 })))

    const error = await http.get('/items').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(HttpError)
    expect(error).toMatchObject({ status: 404, body: { detail: 'não encontrado' }, message: 'HTTP 404' })
  })
})
