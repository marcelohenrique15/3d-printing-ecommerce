import { render, type RenderOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'

/**
 * Renderiza um componente para teste e devolve também o `user` (user-event) para simular interações.
 * Quando o app ganhar providers (router, tema, query client...), eles entram aqui.
 */
export function renderWithUser(ui: ReactElement, options?: RenderOptions) {
  return { user: userEvent.setup(), ...render(ui, options) }
}
