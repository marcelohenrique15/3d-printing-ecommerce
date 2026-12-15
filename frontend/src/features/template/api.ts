import { http } from '@/shared/api'
import type { TemplateItem } from './types'

/** Chamadas HTTP da feature. Sempre via @/shared/api, nunca fetch direto. */
export function listTemplateItems() {
  return http.get<TemplateItem[]>('/template-items')
}
