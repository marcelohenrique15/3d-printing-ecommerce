import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TemplateList } from './TemplateList'

describe('TemplateList', () => {
  it('mostra um item de lista para cada item, na ordem recebida', () => {
    render(
      <TemplateList
        items={[
          { id: '1', name: 'Vaso' },
          { id: '2', name: 'Suporte' },
        ]}
      />,
    )

    const items = screen.getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual(['Vaso', 'Suporte'])
  })

  it('mostra mensagem de vazio quando não há itens', () => {
    render(<TemplateList items={[]} />)

    expect(screen.getByText('Nenhum item encontrado.')).toBeDefined()
    expect(screen.queryByRole('list')).toBeNull()
  })
})
