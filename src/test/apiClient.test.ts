import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError } from '../services/apiClient'

function resposta(status: number, body?: unknown) {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('apiClient', () => {
  it('devolve os dados quando a API responde com sucesso', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(resposta(200, { id: 1, nome: 'Papel' })))

    const dados = await api<{ id: number; nome: string }>('/api/materiais/1')

    expect(dados).toEqual({ id: 1, nome: 'Papel' })
  })

  it('lança ApiError com status e mensagem quando a API responde 404', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(resposta(404, { message: 'Material 5 não encontrado' })),
    )

    const chamada = api('/api/materiais/5')

    await expect(chamada).rejects.toBeInstanceOf(ApiError)
    await expect(chamada).rejects.toMatchObject({
      status: 404,
      message: 'Material 5 não encontrado',
    })
  })

  it('devolve os erros por campo quando a API responde 400', async () => {
    const fieldErrors = [{ field: 'nome', message: 'Nome é obrigatório' }]
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(resposta(400, { message: 'Dados inválidos', fieldErrors })),
    )

    await expect(api('/api/materiais', { method: 'POST', body: '{}' })).rejects.toMatchObject({
      status: 400,
      fieldErrors,
    })
  })

  it('lança ApiError de status 0 quando o servidor está fora do ar', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(api('/api/materiais')).rejects.toMatchObject({ status: 0 })
  })

  it('envia o token no cabeçalho Authorization', async () => {
    localStorage.setItem('token', 'abc123')
    const fetchFalso = vi.fn().mockResolvedValue(resposta(200, {}))
    vi.stubGlobal('fetch', fetchFalso)

    await api('/api/materiais')

    const cabecalhos = fetchFalso.mock.calls[0][1].headers as Headers
    expect(cabecalhos.get('Authorization')).toBe('Bearer abc123')
  })
})