import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { ApiError } from "../../services/apiClient";

import {
  listarSolicitacoes,
} from "../../services/solicitacaoServices";

import type {
  SolicitacaoPage,
  StatusSolicitacao,
} from "../../types/solicitacao";

import "./Solicitacoes.css";

const STATUS_LABELS: Record<StatusSolicitacao, string> = {
  Pendente: "Pendente",
  Confirmada: "Confirmada",
  Coletada: "Coletada",
  Cancelada: "Cancelada",
};

function formatarData(data: string): string {
  const dataFormatada = new Date(data);

  if (Number.isNaN(dataFormatada.getTime())) {
    return "Data indisponível";
  }

  return dataFormatada.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export default function SolicitacoesListPage() {
  const [resultado, setResultado] =
    useState<SolicitacaoPage | null>(null);

  const [status, setStatus] =
    useState<StatusSolicitacao | "">("");

  const [pagina, setPagina] = useState(0);

  const [carregando, setCarregando] =
    useState(true);

  const [erro, setErro] = useState("");

  const [tentativa, setTentativa] = useState(0);

  const tamanhoPagina = 10;

  useEffect(() => {
    let ativo = true;

    async function carregarSolicitacoes() {
      setCarregando(true);
      setErro("");

      try {
        const resposta = await listarSolicitacoes({
          status: status || undefined,
          page: pagina,
          size: tamanhoPagina,
        });

        if (ativo) {
          setResultado(resposta);
        }
      } catch (erro) {
        if (ativo) {
          setResultado(null);

          setErro(
            erro instanceof ApiError
              ? erro.message
              : "Não foi possível carregar as solicitações.",
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void carregarSolicitacoes();

    return () => {
      ativo = false;
    };
  }, [status, pagina, tentativa]);

  function alterarFiltro(valor: string) {
    setStatus(valor as StatusSolicitacao | "");
    setPagina(0);
  }

  function limparFiltros() {
    setStatus("");
    setPagina(0);
  }

  const solicitacoes = resultado?.content ?? [];

  const totalPaginas = resultado?.totalPages;

  const ultimaPagina =
    resultado?.last ??
    (
      totalPaginas !== undefined
        ? pagina + 1 >= totalPaginas
        : solicitacoes.length < tamanhoPagina
    );

  return (
    <section className="solicitacoes-page">
      <header className="solicitacoes-header">
        <div>
          <h1>Solicitações de coleta</h1>

          <p>
            Consulte e acompanhe suas solicitações
            de coleta de materiais recicláveis.
          </p>
        </div>

        <Link
          to="/solicitacoes/nova"
          className="solicitacoes-btn-primario"
        >
          + Nova solicitação
        </Link>
      </header>

      <div className="solicitacoes-filtros">
        <div className="solicitacoes-campo">
          <label htmlFor="filtroStatus">
            Filtrar por status
          </label>

          <select
            id="filtroStatus"
            value={status}
            onChange={(evento) =>
              alterarFiltro(evento.target.value)
            }
          >
            <option value="">
              Todos os status
            </option>

            <option value="Pendente">
              Pendente
            </option>

            <option value="Confirmada">
              Confirmada
            </option>

            <option value="Coletada">
              Coletada
            </option>

            <option value="Cancelada">
              Cancelada
            </option>
          </select>
        </div>

        <button
          type="button"
          onClick={limparFiltros}
          disabled={!status}
        >
          Limpar filtros
        </button>

        <button
          type="button"
          disabled={carregando}
          onClick={() =>
            setTentativa((anterior) => anterior + 1)
          }
        >
          Atualizar
        </button>
      </div>

      {carregando && (
        <div
          className="solicitacoes-carregando"
          role="status"
        >
          Carregando solicitações...
        </div>
      )}

      {!carregando && erro && (
        <div
          className="solicitacoes-erro"
          role="alert"
        >
          <p>{erro}</p>

          <button
            type="button"
            onClick={() =>
              setTentativa((anterior) => anterior + 1)
            }
          >
            Tentar novamente
          </button>
        </div>
      )}

      {!carregando &&
        !erro &&
        solicitacoes.length === 0 && (
          <div className="solicitacoes-vazio">
            <h2>Nenhuma solicitação encontrada</h2>

            <p>
              {status
                ? "Não existem solicitações com o status selecionado nesta página."
                : "Nenhuma solicitação encontrada nesta página."}
            </p>

            {status ? (
              <button
                type="button"
                onClick={limparFiltros}
              >
                Limpar filtros
              </button>
            ) : (
              <Link to="/solicitacoes/nova">
                Criar uma solicitação
              </Link>
            )}
          </div>
        )}

      {!carregando &&
        !erro &&
        solicitacoes.length > 0 && (
          <>
            {resultado?.totalElements !== undefined && (
              <p className="solicitacoes-contagem">
                Total de solicitações:{" "}
                {resultado.totalElements}
              </p>
            )}

            <div className="solicitacoes-tabela-container">
              <table className="solicitacoes-tabela">
                <caption>
                  Solicitações de coleta cadastradas
                </caption>

                <thead>
                  <tr>
                    <th scope="col">Código</th>
                    <th scope="col">Ponto de coleta</th>
                    <th scope="col">Data</th>
                    <th scope="col">Materiais</th>
                    <th scope="col">Quantidade</th>
                    <th scope="col">Status</th>
                    <th scope="col">Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {solicitacoes.map((solicitacao) => {
                    const quantidadeTotal =
                      solicitacao.itens.reduce(
                        (total, item) =>
                          total + item.quantidade,
                        0,
                      );

                    return (
                      <tr key={solicitacao.id}>
                        <td>#{solicitacao.id}</td>

                        <td>
                          Ponto #{solicitacao.pontoColetaId}
                        </td>

                        <td>
                          {formatarData(
                            solicitacao.dataSolicitacao,
                          )}
                        </td>

                        <td>
                          {solicitacao.itens.length}
                        </td>

                        <td>
                          {quantidadeTotal.toLocaleString(
                            "pt-BR",
                            {
                              maximumFractionDigits: 2,
                            },
                          )}{" "}
                          kg
                        </td>

                        <td>
                          <span
                            className={
                              `solicitacoes-status ` +
                              `status-${solicitacao.status.toLowerCase()}`
                            }
                          >
                            {STATUS_LABELS[solicitacao.status]}
                          </span>
                        </td>

                        <td>
                          <Link
                            to={`/solicitacoes/${solicitacao.id}`}
                            aria-label={
                              `Ver detalhes da solicitação ${solicitacao.id}`
                            }
                          >
                            Ver detalhes
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

      {!carregando &&
        !erro &&
        (solicitacoes.length > 0 || pagina > 0) && (
          <nav
            className="solicitacoes-paginacao"
            aria-label="Paginação das solicitações"
          >
            <button
              type="button"
              disabled={pagina === 0}
              onClick={() =>
                setPagina((anterior) =>
                  Math.max(0, anterior - 1),
                )
              }
            >
              Anterior
            </button>

            <span>
              Página {pagina + 1}
              {totalPaginas !== undefined &&
                totalPaginas > 0 &&
                ` de ${totalPaginas}`}
            </span>

            <button
              type="button"
              disabled={ultimaPagina}
              onClick={() =>
                setPagina((anterior) => anterior + 1)
              }
            >
              Próxima
            </button>
          </nav>
        )}
    </section>
  );
}
