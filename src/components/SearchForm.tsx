import { useState } from 'react'
import type { FormEvent } from 'react'

interface SearchFormProps {
  label: string
  onSearch: (termo: string) => void
}

export default function SearchForm({ label, onSearch }: SearchFormProps) {
  const [termo, setTermo] = useState('')
  const [erro, setErro] = useState<string | null>(null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const valor = termo.trim()

    if (valor.length < 2) {
      setErro('Digite pelo menos 2 caracteres')
      return
    }

    setErro(null)
    onSearch(valor)
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="busca">{label}</label>
      <input
        id="busca"
        type="search"
        value={termo}
        onChange={(e) => setTermo(e.target.value)}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? 'busca-erro' : undefined}
      />
      {erro && (
        <p id="busca-erro" role="alert" className="field-error">
          {erro}
        </p>
      )}
      <button type="submit">Buscar</button>
    </form>
  )
}