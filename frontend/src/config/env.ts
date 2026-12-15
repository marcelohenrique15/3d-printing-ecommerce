/**
 * Único lugar que lê variáveis de ambiente. Não há valores default: o .env é obrigatório.
 * ATENÇÃO: tudo com prefixo VITE_ vai para o bundle e é PÚBLICO. Nunca coloque segredos aqui.
 */
export function required(name: string, value: string | undefined): string {
  if (!value?.trim()) {
    throw new Error(`Variável de ambiente ${name} não definida. Copie .env.example para .env e preencha.`)
  }
  return value
}

export const env = {
  apiUrl: required('VITE_API_URL', import.meta.env.VITE_API_URL),
} as const
