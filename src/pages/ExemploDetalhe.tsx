import { Link, useParams } from 'react-router-dom'

export default function ExemploDetalhe() {
  const { id } = useParams()

  return (
    <section aria-labelledby="titulo-detalhe">
      <h1 id="titulo-detalhe">Detalhe do item {id}</h1>
      <p>
        Esta página mostra uma rota com parâmetro: o número <strong>{id}</strong> vem
        direto do endereço.
      </p>
      <p>
        <Link to="/">Voltar para o início</Link>
      </p>
    </section>
  )
}