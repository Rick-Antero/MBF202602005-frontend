import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  excluirPontoColeta,
  listarBairrosParaFiltro,
  listarMateriaisParaFiltro,
  listarPontosColeta,
} from "../../services/pontoColetaService";
import type { MaterialResponse } from "../../types/material";
import type {
  BairroResponse,
  PontoColetaPage,
  PontoColetaResponse,
} from "../../types/pontoColeta";
import "./pontosColeta.css";

interface RouteState {
  feedback?: string;
}

function mensagemErro(erro: unknown, alternativa: string): string {
  return erro instanceof Error ? erro.message : alternativa;
}

export default function PontosColetaListPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const location = useLocation();
  const feedbackInicial = (location.state as RouteState | null)?.feedback;
  const [pagina, setPagina] = useState<PontoColetaPage | null>(null);
  const [materiais, setMateriais] = useState<MaterialResponse[]>([]);
  const [bairros, setBairros] = useState<BairroResponse[]>([]);
  const [texto, setTexto] = useState("");
  const [bairroId, setBairroId] = useState("");
  const [materialId, setMaterialId] = useState("");
  const [status, setStatus] = useState("todos");
  const [numeroPagina, setNumeroPagina] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [erroFiltros, setErroFiltros] = useState<string | null>(null);
  const [feedback, setFeedback] = useState(feedbackInicial ?? null);
  const [excluindoId, setExcluindoId] = useState<number | string | null>(null);
  const [atualizacao, setAtualizacao] = useState(0);

  useEffect(() => {
    let ativo = true;
    Promise.all([listarMateriaisParaFiltro(), listarBairrosParaFiltro()])
      .then(([listaMateriais, listaBairros]) => {
        if (!ativo) return;
        setMateriais(listaMateriais);
        setBairros(listaBairros);
        setErroFiltros(null);
      })
      .catch((erroCarregamento: unknown) => {
        if (ativo) {
          setErroFiltros(
            mensagemErro(erroCarregamento, "Não foi possível carregar os filtros."),
          );
        }
      });
    return () => {
      ativo = false;
    };
  }, [atualizacao]);

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro(null);
    const ativoFiltro = status === "todos" ? undefined : status === "ativos";

    listarPontosColeta({
      texto,
      bairroId: bairroId || undefined,
      materialId: materialId || undefined,
      ativo: ativoFiltro,
      page: numeroPagina,
      size: 12,
    })
      .then((resultado) => {
        if (ativo) setPagina(resultado);
      })
      .catch((erroCarregamento: unknown) => {
        if (ativo) {
          setErro(mensagemErro(erroCarregamento, "Não foi possível carregar os pontos."));
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [texto, bairroId, materialId, status, numeroPagina, atualizacao]);

  async function handleExcluir(ponto: PontoColetaResponse) {
    const confirmou = window.confirm(
      `Deseja realmente excluir o ponto "${ponto.nome}"?`,
    );
    if (!confirmou) return;

    setExcluindoId(ponto.id);
    setErro(null);
    setFeedback(null);
    try {
      await excluirPontoColeta(ponto.id);
      setFeedback(`Ponto "${ponto.nome}" excluído com sucesso.`);
      setAtualizacao((valor) => valor + 1);
    } catch (erroExclusao: unknown) {
      const detalhe = mensagemErro(erroExclusao, "Não foi possível excluir o ponto.");
      setErro(detalhe);
    } finally {
      setExcluindoId(null);
    }
  }

  function limparFiltros() {
    setTexto("");
    setBairroId("");
    setMaterialId("");
    setStatus("todos");
    setNumeroPagina(0);
  }

  return (
    <section className="ponto-page" aria-labelledby="titulo-pontos">
      <header className="ponto-page__header">
        <div>
          <p className="ponto-eyebrow">Encontre um destino para reciclar</p>
          <h1 id="titulo-pontos">Pontos de coleta</h1>
          <p className="ponto-intro">
            Consulte os locais, confira o que cada um recebe e encontre o ponto
            mais adequado para você.
          </p>
        </div>
        {isAdmin && (
          <Link className="ponto-button ponto-button--primary" to="/pontos-coleta/novo">
            Cadastrar ponto
          </Link>
        )}
      </header>

      {feedback && (
        <div className="ponto-alert ponto-alert--success" role="status">
          {feedback}
        </div>
      )}

      <form className="ponto-filter" onSubmit={(event) => event.preventDefault()}>
        <div className="ponto-filter__search">
          <label htmlFor="ponto-texto">Buscar ponto</label>
          <input
            id="ponto-texto"
            type="search"
            value={texto}
            onChange={(event) => {
              setTexto(event.target.value);
              setNumeroPagina(0);
            }}
            placeholder="Nome ou endereço"
          />
        </div>
        <div>
          <label htmlFor="ponto-material">Material aceito</label>
          <select
            id="ponto-material"
            value={materialId}
            onChange={(event) => {
              setMaterialId(event.target.value);
              setNumeroPagina(0);
            }}
          >
            <option value="">Todos os materiais</option>
            {materiais.map((material) => (
              <option key={material.id} value={material.id}>
                {material.nome} — {material.categoria}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ponto-bairro">Bairro</label>
          <select
            id="ponto-bairro"
            value={bairroId}
            onChange={(event) => {
              setBairroId(event.target.value);
              setNumeroPagina(0);
            }}
          >
            <option value="">Todos os bairros</option>
            {bairros.map((bairro) => (
              <option key={bairro.id} value={bairro.id}>
                {bairro.nome} — {bairro.cidade}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ponto-status">Situação</label>
          <select
            id="ponto-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setNumeroPagina(0);
            }}
          >
            <option value="todos">Todos</option>
            <option value="ativos">Ativos</option>
            <option value="inativos">Inativos</option>
          </select>
        </div>
        <button className="ponto-button ponto-button--quiet" type="button" onClick={limparFiltros}>
          Limpar filtros
        </button>
      </form>

      {erroFiltros && (
        <div className="ponto-alert ponto-alert--warning" role="alert">
          <span>{erroFiltros}</span>
          <button type="button" onClick={() => setAtualizacao((valor) => valor + 1)}>
            Tentar carregar filtros novamente
          </button>
        </div>
      )}

      {carregando && (
        <div className="ponto-state" role="status">
          Carregando pontos de coleta…
        </div>
      )}

      {!carregando && erro && (
        <div className="ponto-alert ponto-alert--error" role="alert">
          <span>{erro}</span>
          <button type="button" onClick={() => setAtualizacao((valor) => valor + 1)}>
            Tentar novamente
          </button>
        </div>
      )}

      {!carregando && !erro && pagina?.content.length === 0 && (
        <div className="ponto-empty">
          <h2>Nenhum ponto encontrado</h2>
          <p>Altere os filtros ou cadastre um novo ponto de coleta.</p>
        </div>
      )}

      {!carregando && !erro && Boolean(pagina?.content.length) && (
        <>
          <ul className="ponto-grid" aria-label="Lista de pontos de coleta">
            {pagina?.content.map((ponto) => (
              <li className="ponto-card" key={ponto.id}>
                <div className="ponto-card__topline">
                  <span className={`ponto-status ${ponto.ativo ? "is-active" : "is-inactive"}`}>
                    {ponto.ativo ? "Ativo" : "Inativo"}
                  </span>
                  <span className="ponto-card__city">{ponto.bairro.cidade}</span>
                </div>
                <h2>{ponto.nome}</h2>
                <p className="ponto-card__address">
                  {ponto.endereco}<br />
                  {ponto.bairro.nome}, {ponto.bairro.cidade}
                </p>
                {ponto.horarioFuncionamento && (
                  <p className="ponto-card__hours">
                    <strong>Funcionamento:</strong> {ponto.horarioFuncionamento}
                  </p>
                )}
                <div className="ponto-card__actions">
                  <Link to={`/pontos-coleta/${ponto.id}`}>Detalhes</Link>
                  {isAdmin && <Link to={`/pontos-coleta/${ponto.id}/editar`}>Editar</Link>}
                  {isAdmin && <button
                    type="button"
                    disabled={excluindoId === ponto.id}
                    onClick={() => handleExcluir(ponto)}
                  >
                    {excluindoId === ponto.id ? "Excluindo…" : "Excluir"}
                  </button>}
                </div>
              </li>
            ))}
          </ul>

          {pagina && (pagina.totalPages ?? 0) > 1 && (
            <nav className="ponto-pagination" aria-label="Paginação dos pontos">
              <button
                className="ponto-button ponto-button--quiet"
                type="button"
                disabled={pagina.first ?? numeroPagina === 0}
                onClick={() => setNumeroPagina((valor) => Math.max(0, valor - 1))}
              >
                Anterior
              </button>
              <span>
                Página {(pagina.number ?? numeroPagina) + 1} de {pagina.totalPages}
              </span>
              <button
                className="ponto-button ponto-button--quiet"
                type="button"
                disabled={pagina.last ?? numeroPagina >= (pagina.totalPages ?? 1) - 1}
                onClick={() => setNumeroPagina((valor) => valor + 1)}
              >
                Próxima
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
