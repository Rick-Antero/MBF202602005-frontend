import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect } from 'vitest'
import NotFound from '../pages/NotFound'

describe('NotFound', () => {
  it('mostra a mensagem e o link para voltar ao início', () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: /página não encontrada/i }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('link', { name: /voltar para o início/i }),
    ).toHaveAttribute('href', '/')
  })
})