import { useTemplateItems } from '../hooks/useTemplateItems'
import { TemplateList } from './TemplateList'

/** Componente de entrada da feature: é o que o app/ renderiza. */
export function TemplatePage() {
  const state = useTemplateItems()

  return (
    <section>
      <h2>Itens</h2>
      {state.status === 'loading' && <p role="status">Carregando...</p>}
      {state.status === 'error' && <p role="alert">Não foi possível carregar os itens.</p>}
      {state.status === 'success' && <TemplateList items={state.items} />}
    </section>
  )
}
