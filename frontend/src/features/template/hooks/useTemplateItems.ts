import { useEffect, useState } from 'react'
import { listTemplateItems } from '../api'
import type { TemplateItem } from '../types'

export type TemplateItemsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; items: TemplateItem[] }

/** Busca os itens da feature e expõe o estado da requisição. */
export function useTemplateItems(): TemplateItemsState {
  const [state, setState] = useState<TemplateItemsState>({ status: 'loading' })

  useEffect(() => {
    let active = true
    listTemplateItems()
      .then((items) => active && setState({ status: 'success', items }))
      .catch(() => active && setState({ status: 'error' }))
    return () => {
      active = false
    }
  }, [])

  return state
}
