import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { apiUrl, http, HttpResponse, server } from '@/tests/msw'
import { useTemplateItems } from './useTemplateItems'

describe('useTemplateItems', () => {
  it('começa carregando e termina com os itens da API', async () => {
    server.use(http.get(apiUrl('/template-items'), () => HttpResponse.json([{ id: '1', name: 'Vaso' }])))

    const { result } = renderHook(() => useTemplateItems())

    expect(result.current).toEqual({ status: 'loading' })
    await waitFor(() =>
      expect(result.current).toEqual({ status: 'success', items: [{ id: '1', name: 'Vaso' }] }),
    )
  })

  it('termina em erro quando a API falha', async () => {
    server.use(http.get(apiUrl('/template-items'), () => HttpResponse.json(null, { status: 500 })))

    const { result } = renderHook(() => useTemplateItems())

    await waitFor(() => expect(result.current).toEqual({ status: 'error' }))
  })
})
