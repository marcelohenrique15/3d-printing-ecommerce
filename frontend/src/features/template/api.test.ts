import { describe, expect, it } from 'vitest'
import { HttpError } from '@/shared/api'
import { apiUrl, http, HttpResponse, server } from '@/tests/msw'
import { listTemplateItems } from './api'

describe('listTemplateItems', () => {
  it('faz GET em /template-items e devolve os itens', async () => {
    server.use(http.get(apiUrl('/template-items'), () => HttpResponse.json([{ id: '1', name: 'Vaso' }])))

    await expect(listTemplateItems()).resolves.toEqual([{ id: '1', name: 'Vaso' }])
  })

  it('propaga HttpError quando a API responde com erro', async () => {
    server.use(http.get(apiUrl('/template-items'), () => HttpResponse.json({ detail: 'x' }, { status: 503 })))

    await expect(listTemplateItems()).rejects.toMatchObject({ constructor: HttpError, status: 503 })
  })
})
