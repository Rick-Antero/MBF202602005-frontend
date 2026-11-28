import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section aria-labelledby="titulo-404">
      <h1 id="titulo-404">Página não encontrada</h1>
      <p>O endereço que você tentou acessar não existe.</p>
      <p>
        <Link to="/">Voltar para o início</Link>
      </p>
    </section>
  );
}