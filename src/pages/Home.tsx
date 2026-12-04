import { Link } from "react-router-dom";
import "./home.css";

export default function Home() {
  return (
    <section className="home-page" aria-labelledby="titulo-home">
      <p className="home-page__eyebrow">Coleta seletiva em Maceió</p>
      <h1 id="titulo-home">Recicle com mais facilidade na sua região.</h1>
      <p className="home-page__intro">
        Encontre pontos de coleta, confira quais materiais cada local recebe e
        escolha o destino certo para seus recicláveis.
      </p>
      <div className="home-page__actions">
        <Link className="home-page__button" to="/pontos-coleta">
          Encontrar pontos de coleta
        </Link>
        <Link className="home-page__secondary" to="/materiais">
          Ver catálogo de materiais
        </Link>
      </div>
    </section>
  );
}
