import type { TemplateItem } from '../types'

type Props = {
  items: TemplateItem[]
}

export function TemplateList({ items }: Props) {
  if (items.length === 0) return <p>Nenhum item encontrado.</p>

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  )
}
