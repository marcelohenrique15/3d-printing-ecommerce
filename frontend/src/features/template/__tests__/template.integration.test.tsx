import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { apiUrl, http, HttpResponse, renderWithUser, server } from '@/tests'
import { TemplatePage } from '../index'

// Integração: a feature inteira (componente + hook + api + cliente http) com a API simulada pelo MSW.
// Importa só pela API pública (index.ts), como o app/ faria.
describe('Feature template', () => {
  it('busca os itens na API e mostra a lista', async () => {
    server.use(
      http.get(apiUrl('/template-items'), () =>
        HttpResponse.json([
          { id: '1', name: 'Vaso' },
          { id: '2', name: 'Suporte' },
        ]),
      ),
    )

    renderWithUser(<TemplatePage />)

    expect(screen.getByRole('status').textContent).toBe('Carregando...')
    const items = await screen.findAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual(['Vaso', 'Suporte'])
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('mostra mensagem de vazio quando a API não retorna itens', async () => {
    server.use(http.get(apiUrl('/template-items'), () => HttpResponse.json([])))

    renderWithUser(<TemplatePage />)

    expect(await screen.findByText('Nenhum item encontrado.')).toBeDefined()
  })

  it('mostra erro quando a API falha', async () => {
    server.use(http.get(apiUrl('/template-items'), () => HttpResponse.json(null, { status: 500 })))

    renderWithUser(<TemplatePage />)

    expect((await screen.findByRole('alert')).textContent).toBe('Não foi possível carregar os itens.')
  })
})
