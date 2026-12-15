import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useTemplateItems, type TemplateItemsState } from '../hooks/useTemplateItems'
import { TemplatePage } from './TemplatePage'

// Unitário: isola o componente do hook (e, portanto, da API).
vi.mock('../hooks/useTemplateItems')
const mockState = (state: TemplateItemsState) => vi.mocked(useTemplateItems).mockReturnValue(state)

describe('TemplatePage', () => {
  beforeEach(() => vi.resetAllMocks())

  it('mostra carregando enquanto busca', () => {
    mockState({ status: 'loading' })
    render(<TemplatePage />)

    expect(screen.getByRole('status').textContent).toBe('Carregando...')
  })

  it('mostra erro quando a busca falha', () => {
    mockState({ status: 'error' })
    render(<TemplatePage />)

    expect(screen.getByRole('alert').textContent).toBe('Não foi possível carregar os itens.')
  })

  it('mostra a lista quando a busca termina', () => {
    mockState({ status: 'success', items: [{ id: '1', name: 'Vaso' }] })
    render(<TemplatePage />)

    expect(screen.getByRole('listitem').textContent).toBe('Vaso')
    expect(screen.queryByRole('status')).toBeNull()
  })
})
