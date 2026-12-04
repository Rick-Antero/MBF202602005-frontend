import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";

import { ApiError } from "../../services/apiClient";
import { useAuth } from "../../hooks/useAuth";

import {
  buscarSolicitacao,
  atualizarStatusSolicitacao,
} from "../../services/solicitacaoServices";

import type {
  SolicitacaoResponse,
  StatusSolicitacao,
} from "../../types/solicitacao";

import "./Solicitacoes.css";

const STATUS_LABELS: Record<StatusSolicitacao, string> = {
  Pendente: "Pendente",
  Confirmada: "Confirmada",
  Coletada: "Coletada",
  Cancelada: "Cancelada",
};

const STATUS_DESCRICOES: Record<StatusSolicitacao, string> = {
  Pendente: "A solicitação está aguardando confirmação.",
  Confirmada: "A solicitação foi confirmada e aguarda a coleta.",
  Coletada: "A coleta dos materiais foi concluída.",
  Cancelada: "A solicitação foi cancelada.",
};

const TRANSICOES_PERMITIDAS: Record<
  StatusSolicitacao,
  StatusSolicitacao[]
> = {
  Pendente: ["Confirmada", "Cancelada"],
  Confirmada: ["Coletada", "Cancelada"],
  Coletada: [],
  Cancelada: [],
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

function formatarQuantidade(quantidade: number): string {
  return quantidade.toLocaleString("pt-BR", {
    maximumFractionDigits: 2,
  });
}

export default function SolicitacaoDetalhePage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { user } = useAuth();
  const podeAtualizarStatus = user?.role === "ADMIN";

  const [solicitacao, setSolicitacao] =
    useState<SolicitacaoResponse | null>(null);

  const [carregando, setCarregando] =
    useState(true);

  const [atualizando, setAtualizando] =
    useState(false);

  const [erro, setErro] = useState("");

  const [erroAcao, setErroAcao] = useState("");

  const [mensagem, setMensagem] = useState<string>(
    location.state?.mensagem ?? "",
  );

  const [novoStatus, setNovoStatus] =
    useState<StatusSolicitacao | "">("");

  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;

    async function carregarSolicitacao() {
      setCarregando(true);
      setErro("");
      setSolicitacao(null);
      setNovoStatus("");
      setErroAcao("");

      if (!id || !/^[1-9]\d*$/.test(id)) {
        setErro("Identificador de solicitação inválido.");
        setCarregando(false);
        return;
      }

      try {
        const resposta =
          await buscarSolicitacao(id);

        if (ativo) {
          setSolicitacao(resposta);
        }
      } catch (erro) {
        if (ativo) {
          setErro(
            erro instanceof ApiError
              ? erro.message
              : "Não foi possível carregar a solicitação.",
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void carregarSolicitacao();

    return () => {
      ativo = false;
    };
  }, [id, tentativa]);

  async function alterarStatus() {
    if (
      !solicitacao ||
      !novoStatus ||
      atualizando
    ) {
      return;
    }

    setErroAcao("");
    setMensagem("");

    const transicoes =
      TRANSICOES_PERMITIDAS[solicitacao.status];

    if (!transicoes.includes(novoStatus)) {
      setErroAcao(
        "Esta alteração de status não é permitida.",
      );

      return;
    }

    const confirmou = window.confirm(
      `Deseja alterar o status da solicitação para ${STATUS_LABELS[novoStatus]}?`,
    );

    if (!confirmou) {
      return;
    }

    setAtualizando(true);

    try {
      const resposta =
        await atualizarStatusSolicitacao(
          solicitacao.id,
          {
            status: novoStatus,
          },
        );

      setSolicitacao(resposta);
      setNovoStatus("");

      setMensagem(
        "Status da solicitação atualizado com sucesso!",
      );
    } catch (erro) {
      setErroAcao(
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível atualizar o status.",
      );
    } finally {
      setAtualizando(false);
    }
  }

  const quantidadeTotal =
    solicitacao?.itens.reduce(
      (total, item) => total + item.quantidade,
      0,
    ) ?? 0;

  const transicoesDisponiveis = solicitacao
    ? TRANSICOES_PERMITIDAS[solicitacao.status]
    : [];

  return (
    <section className="solicitacoes-page">
      <header className="solicitacoes-header">
        <div>
          <h1>
            {solicitacao
              ? `Solicitação #${solicitacao.id}`
              : "Detalhes da solicitação"}
          </h1>

          <p>
            Consulte as informações e acompanhe
            o andamento da coleta.
          </p>
        </div>

        <Link to="/solicitacoes">
          Voltar para solicitações
        </Link>
      </header>

      {mensagem && (
        <div
          className="solicitacoes-sucesso"
          role="status"
        >
          {mensagem}
        </div>
      )}

      {carregando && (
        <div
          className="solicitacoes-carregando"
          role="status"
        >
          Carregando solicitação...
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

      {!carregando && !erro && solicitacao && (
        <>
          <section className="solicitacoes-card">
            <h2>Status atual</h2>

            <span
              className={
                `solicitacoes-status ` +
                `status-${solicitacao.status.toLowerCase()}`
              }
            >
              {STATUS_LABELS[solicitacao.status]}
            </span>

            <p>
              {STATUS_DESCRICOES[solicitacao.status]}
            </p>

            <ol
              className="solicitacoes-etapas"
              aria-label="Etapas da solicitação"
            >
              <li
                className={
                  solicitacao.status === "Pendente"
                    ? "etapa-atual"
                    : "etapa-concluida"
                }
                aria-current={
                  solicitacao.status === "Pendente"
                    ? "step"
                    : undefined
                }
              >
                Pendente
              </li>

              {solicitacao.status !== "Cancelada" && (
                <>
                  <li
                    className={
                      solicitacao.status === "Confirmada"
                        ? "etapa-atual"
                        : solicitacao.status === "Coletada"
                          ? "etapa-concluida"
                          : "etapa-pendente"
                    }
                    aria-current={
                      solicitacao.status === "Confirmada"
                        ? "step"
                        : undefined
                    }
                  >
                    Confirmada
                  </li>

                  <li
                    className={
                      solicitacao.status === "Coletada"
                        ? "etapa-atual"
                        : "etapa-pendente"
                    }
                    aria-current={
                      solicitacao.status === "Coletada"
                        ? "step"
                        : undefined
                    }
                  >
                    Coletada
                  </li>
                </>
              )}

              {solicitacao.status === "Cancelada" && (
                <li
                  className="etapa-cancelada"
                  aria-current="step"
                >
                  Cancelada
                </li>
              )}
            </ol>
          </section>

          <section className="solicitacoes-card">
            <h2>Informações da solicitação</h2>

            <dl className="solicitacoes-informacoes">
              <div>
                <dt>Código</dt>
                <dd>#{solicitacao.id}</dd>
              </div>

              <div>
                <dt>Ponto de coleta</dt>
                <dd>
                  <Link
                    to={`/pontos-coleta/${solicitacao.pontoColetaId}`}
                  >
                    Ponto #{solicitacao.pontoColetaId}
                  </Link>
                </dd>
              </div>

              <div>
                <dt>Data da solicitação</dt>
                <dd>
                  {formatarData(
                    solicitacao.dataSolicitacao,
                  )}
                </dd>
              </div>

              <div>
                <dt>Última atualização</dt>
                <dd>
                  {formatarData(
                    solicitacao.dataAtualizacao,
                  )}
                </dd>
              </div>
            </dl>
          </section>

          <section className="solicitacoes-card">
            <h2>Materiais solicitados</h2>

            <div className="solicitacoes-tabela-container">
              <table className="solicitacoes-tabela">
                <caption>
                  Materiais e quantidades da solicitação
                </caption>

                <thead>
                  <tr>
                    <th scope="col">Material</th>
                    <th scope="col">Quantidade (kg)</th>
                  </tr>
                </thead>

                <tbody>
                  {solicitacao.itens.map((item) => (
                    <tr key={item.id}>
                      <td>{item.materialNome}</td>

                      <td>
                        {formatarQuantidade(
                          item.quantidade,
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>

                <tfoot>
                  <tr>
                    <th scope="row">Total</th>

                    <td>
                      <strong>
                        {formatarQuantidade(
                          quantidadeTotal,
                        )}{" "}
                        kg
                      </strong>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <section className="solicitacoes-card">
            <h2>Observações</h2>

            <p className="solicitacoes-observacao">
              {solicitacao.observacao ||
                "Nenhuma observação informada."}
            </p>
          </section>

          <section className="solicitacoes-card">
            <h2>Alterar status</h2>

            {!podeAtualizarStatus ? (
              <p>Somente o perfil ADMIN pode alterar o status da solicitação.</p>
            ) : (
              <>
            {erroAcao && (
              <div
                className="solicitacoes-erro"
                role="alert"
              >
                {erroAcao}
              </div>
            )}

            {transicoesDisponiveis.length === 0 ? (
              <p>
                Esta solicitação está encerrada e
                não permite novas alterações de status.
              </p>
            ) : (
              <>
                <p>
                  Selecione o novo status da solicitação.
                  A alteração depende das permissões
                  do usuário autenticado.
                </p>

                <div className="solicitacoes-campo">
                  <label htmlFor="novoStatus">
                    Novo status
                  </label>

                  <select
                    id="novoStatus"
                    value={novoStatus}
                    disabled={atualizando}
                    onChange={(evento) => {
                      setNovoStatus(
                        evento.target.value as
                          StatusSolicitacao | "",
                      );

                      setErroAcao("");
                    }}
                  >
                    <option value="">
                      Selecione o novo status
                    </option>

                    {transicoesDisponiveis.map(
                      (status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {STATUS_LABELS[status]}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <button
                  type="button"
                  className="solicitacoes-btn-primario"
                  onClick={alterarStatus}
                  disabled={
                    !novoStatus || atualizando
                  }
                >
                  {atualizando
                    ? "Atualizando..."
                    : "Atualizar status"}
                </button>
              </>
            )}
              </>
            )}
          </section>

          <div className="solicitacoes-acoes">
            <Link to="/solicitacoes">
              Voltar para listagem
            </Link>

            <button
              type="button"
              disabled={atualizando}
              onClick={() => {
                setMensagem("");
                setTentativa(
                  (anterior) => anterior + 1,
                );
              }}
            >
              Atualizar informações
            </button>
          </div>
        </>
      )}
    </section>
  );
}
