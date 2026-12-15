import { describe, expect, it } from 'vitest'
import { env, required } from './env'

describe('required', () => {
  it('devolve o valor quando está preenchido', () => {
    expect(required('VITE_X', 'http://api')).toBe('http://api')
  })

  it.each([undefined, '', '   '])('lança erro quando o valor é %j', (value) => {
    expect(() => required('VITE_X', value)).toThrow('Variável de ambiente VITE_X não definida')
  })
})

describe('env', () => {
  it('lê VITE_API_URL do ambiente', () => {
    expect(env.apiUrl).toBe(import.meta.env.VITE_API_URL)
  })
})
