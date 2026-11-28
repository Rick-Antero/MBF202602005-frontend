import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import SearchForm from '../components/SearchForm'

describe('SearchForm', () => {
  it('mostra erro e não busca quando o texto é muito curto', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<SearchForm label="Buscar material" onSearch={onSearch} />)

    await user.type(screen.getByLabelText(/buscar material/i), 'a')
    await user.click(screen.getByRole('button', { name: /buscar/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/pelo menos 2 caracteres/i)
    expect(onSearch).not.toHaveBeenCalled()
  })

  it('chama a busca com o texto digitado quando é válido', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<SearchForm label="Buscar material" onSearch={onSearch} />)

    await user.type(screen.getByLabelText(/buscar material/i), '  papel  ')
    await user.click(screen.getByRole('button', { name: /buscar/i }))

    expect(onSearch).toHaveBeenCalledWith('papel')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('limpa o erro depois de uma busca válida', async () => {
    const user = userEvent.setup()
    render(<SearchForm label="Buscar material" onSearch={() => {}} />)

    const campo = screen.getByLabelText(/buscar material/i)
    await user.type(campo, 'a')
    await user.click(screen.getByRole('button', { name: /buscar/i }))
    expect(screen.getByRole('alert')).toBeInTheDocument()

    await user.type(campo, 'bc')
    await user.click(screen.getByRole('button', { name: /buscar/i }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})