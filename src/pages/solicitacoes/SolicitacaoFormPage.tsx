import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { ApiError } from "../../services/apiClient";

import {
  listarPontosColeta,
  listarMateriaisAceitos,
} from "../../services/pontoColetaService";

import {
  criarSolicitacao,
} from "../../services/solicitacaoServices";

import type {
  PontoColetaResponse,
  PontoMaterialResponse,
} from "../../types/pontoColeta";

import type {
  SolicitacaoPayload,
} from "../../types/solicitacao";

import "./Solicitacoes.css";

interface ItemFormulario {
  chave: number;
  materialId: string;
  quantidade: string;
}

export default function SolicitacaoFormPage() {
  const navigate = useNavigate();

  const [pontos, setPontos] =
    useState<PontoColetaResponse[]>([]);

  const [materiais, setMateriais] =
    useState<PontoMaterialResponse[]>([]);

  const [pontoColetaId, setPontoColetaId] =
    useState("");

  const [observacao, setObservacao] =
    useState("");

  const [itens, setItens] =
    useState<ItemFormulario[]>([
      {
        chave: 1,
        materialId: "",
        quantidade: "",
      },
    ]);

  const [proximaChave, setProximaChave] =
    useState(2);

  const [carregandoPontos, setCarregandoPontos] =
    useState(true);

  const [carregandoMateriais, setCarregandoMateriais] =
    useState(false);

  const [enviando, setEnviando] =
    useState(false);

  const [erroPontos, setErroPontos] =
    useState("");

  const [erroMateriais, setErroMateriais] =
    useState("");

  const [erroFormulario, setErroFormulario] =
    useState("");

  const [tentativaPontos, setTentativaPontos] =
    useState(0);

  const [tentativaMateriais, setTentativaMateriais] =
    useState(0);

  // Carrega todos os pontos de coleta ativos.
  useEffect(() => {
    let ativo = true;

    async function carregarPontos() {
      setCarregandoPontos(true);
      setErroPontos("");

      try {
        const todosPontos: PontoColetaResponse[] = [];
        let pagina = 0;

        while (true) {
          const resposta = await listarPontosColeta({
            ativo: true,
            page: pagina,
            size: 50,
          });

          if (!ativo) return;

          todosPontos.push(...resposta.content);

          if (
            resposta.last === true ||
            resposta.content.length === 0 ||
            (
              resposta.totalPages !== undefined &&
              pagina + 1 >= resposta.totalPages
            ) ||
            (
              resposta.last === undefined &&
              resposta.totalPages === undefined &&
              resposta.content.length < 50
            )
          ) {
            break;
          }

          pagina++;
        }

        if (ativo) {
          setPontos(todosPontos);
        }
      } catch (erro) {
        if (ativo) {
          setErroPontos(
            erro instanceof ApiError
              ? erro.message
              : "Não foi possível carregar os pontos de coleta.",
          );
        }
      } finally {
        if (ativo) {
          setCarregandoPontos(false);
        }
      }
    }

    void carregarPontos();

    return () => {
      ativo = false;
    };
  }, [tentativaPontos]);

  // Carrega os materiais aceitos pelo ponto selecionado.
  useEffect(() => {
    let ativo = true;

    if (!pontoColetaId) {
      return;
    }

    async function carregarMateriais() {
      setCarregandoMateriais(true);
      setErroMateriais("");

      try {
        const resposta =
          await listarMateriaisAceitos(pontoColetaId);

        if (ativo) {
          setMateriais(
            resposta.filter(
              (item) => item.material.ativo,
            ),
          );
        }
      } catch (erro) {
        if (ativo) {
          setErroMateriais(
            erro instanceof ApiError
              ? erro.message
              : "Não foi possível carregar os materiais aceitos.",
          );
        }
      } finally {
        if (ativo) {
          setCarregandoMateriais(false);
        }
      }
    }

    void carregarMateriais();

    return () => {
      ativo = false;
    };
  }, [pontoColetaId, tentativaMateriais]);

  function selecionarPonto(id: string) {
    setPontoColetaId(id);
    setMateriais([]);
    setErroMateriais("");
    setErroFormulario("");
    setCarregandoMateriais(Boolean(id));

    // Remove os materiais selecionados anteriormente.
    setItens([
      {
        chave: 1,
        materialId: "",
        quantidade: "",
      },
    ]);

    setProximaChave(2);
  }

  function adicionarItem() {
    if (itens.length >= materiais.length) {
      return;
    }

    setItens((anteriores) => [
      ...anteriores,
      {
        chave: proximaChave,
        materialId: "",
        quantidade: "",
      },
    ]);

    setProximaChave((anterior) => anterior + 1);
    setErroFormulario("");
  }

  function removerItem(chave: number) {
    if (itens.length <= 1) {
      return;
    }

    setItens((anteriores) =>
      anteriores.filter(
        (item) => item.chave !== chave,
      ),
    );

    setErroFormulario("");
  }

  function atualizarItem(
    chave: number,
    campo: "materialId" | "quantidade",
    valor: string,
  ) {
    setItens((anteriores) =>
      anteriores.map((item) =>
        item.chave === chave
          ? { ...item, [campo]: valor }
          : item,
      ),
    );

    setErroFormulario("");
  }

  function materiaisDisponiveis(
    itemAtual: ItemFormulario,
  ) {
    return materiais.filter((vinculo) => {
      const materialId = String(vinculo.material.id);

      return (
        materialId === itemAtual.materialId ||
        !itens.some(
          (item) =>
            item.chave !== itemAtual.chave &&
            item.materialId === materialId,
        )
      );
    });
  }

  function validarFormulario(): string | null {
    if (!pontoColetaId) {
      return "Selecione um ponto de coleta.";
    }

    if (
      carregandoMateriais ||
      erroMateriais ||
      materiais.length === 0
    ) {
      return "Os materiais aceitos pelo ponto não estão disponíveis.";
    }

    if (itens.length === 0) {
      return "Adicione pelo menos um material.";
    }

    const materiaisInformados = new Set<string>();

    for (const item of itens) {
      if (!item.materialId) {
        return "Selecione todos os materiais.";
      }

      const materialAceito = materiais.some(
        (vinculo) =>
          String(vinculo.material.id) ===
          item.materialId,
      );

      if (!materialAceito) {
        return "Um dos materiais não é aceito pelo ponto selecionado.";
      }

      if (materiaisInformados.has(item.materialId)) {
        return "Não é permitido repetir materiais.";
      }

      materiaisInformados.add(item.materialId);

      const quantidade = Number(item.quantidade);

      if (
        !Number.isFinite(quantidade) ||
        quantidade < 0.01
      ) {
        return "Informe uma quantidade maior que zero para cada material.";
      }

      if (
        !/^\d{1,8}(\.\d{1,2})?$/.test(
          item.quantidade,
        )
      ) {
        return "A quantidade deve possuir até 8 dígitos inteiros e 2 casas decimais.";
      }
    }

    if (observacao.length > 500) {
      return "A observação deve possuir no máximo 500 caracteres.";
    }

    return null;
  }

  async function enviarSolicitacao(
    evento: FormEvent<HTMLFormElement>,
  ) {
    evento.preventDefault();

    if (enviando) return;

    setErroFormulario("");

    const erroValidacao = validarFormulario();

    if (erroValidacao) {
      setErroFormulario(erroValidacao);
      return;
    }

    const payload: SolicitacaoPayload = {
      pontoColetaId: Number(pontoColetaId),
      observacao: observacao.trim() || null,
      itens: itens.map((item) => ({
        materialId: Number(item.materialId),
        quantidade: Number(item.quantidade),
      })),
    };

    setEnviando(true);

    try {
      const resposta =
        await criarSolicitacao(payload);

      navigate(`/solicitacoes/${resposta.id}`, {
        state: {
          mensagem: "Solicitação cadastrada com sucesso!",
        },
      });
    } catch (erro) {
      if (erro instanceof ApiError) {
        const detalhes = erro.fieldErrors
          ?.map((campo) => campo.message)
          .join(" ");

        setErroFormulario(
          detalhes
            ? `${erro.message}: ${detalhes}`
            : erro.message,
        );
      } else {
        setErroFormulario(
          "Ocorreu um erro ao cadastrar a solicitação.",
        );
      }
    } finally {
      setEnviando(false);
    }
  }

  const quantidadeTotal = itens.reduce(
    (total, item) => {
      const quantidade = Number(item.quantidade);

      return total + (
        Number.isFinite(quantidade) &&
        quantidade > 0
          ? quantidade
          : 0
      );
    },
    0,
  );

  const pontoSelecionado = pontos.find(
    (ponto) =>
      String(ponto.id) === pontoColetaId,
  );

  return (
    <section className="solicitacoes-page">
      <header className="solicitacoes-header">
        <div>
          <h1>Nova solicitação de coleta</h1>

          <p>
            Selecione um ponto de coleta e informe
            os materiais que deseja encaminhar.
          </p>
        </div>

        <Link to="/solicitacoes">
          Voltar para solicitações
        </Link>
      </header>

      {erroFormulario && (
        <div
          className="solicitacoes-erro"
          role="alert"
        >
          {erroFormulario}
        </div>
      )}

      <form
        className="solicitacoes-form"
        onSubmit={enviarSolicitacao}
        noValidate
      >
        <fieldset disabled={enviando}>
          <legend>Ponto de coleta</legend>

          {carregandoPontos && (
            <p role="status">
              Carregando pontos de coleta...
            </p>
          )}

          {erroPontos && (
            <div role="alert">
              <p>{erroPontos}</p>

              <button
                type="button"
                onClick={() =>
                  setTentativaPontos(
                    (anterior) => anterior + 1,
                  )
                }
              >
                Tentar novamente
              </button>
            </div>
          )}

          {!carregandoPontos &&
            !erroPontos &&
            pontos.length === 0 && (
              <p>
                Nenhum ponto de coleta ativo
                encontrado.
              </p>
            )}

          <div className="solicitacoes-campo">
            <label htmlFor="pontoColeta">
              Ponto de coleta *
            </label>

            <select
              id="pontoColeta"
              value={pontoColetaId}
              onChange={(evento) =>
                selecionarPonto(evento.target.value)
              }
              disabled={
                carregandoPontos ||
                Boolean(erroPontos) ||
                pontos.length === 0
              }
              required
            >
              <option value="">
                Selecione um ponto de coleta
              </option>

              {pontos.map((ponto) => (
                <option
                  key={ponto.id}
                  value={String(ponto.id)}
                >
                  {ponto.nome}
                </option>
              ))}
            </select>
          </div>

          {pontoSelecionado && (
            <div className="solicitacoes-ponto-info">
              <strong>{pontoSelecionado.nome}</strong>

              <p>{pontoSelecionado.endereco}</p>

              <p>
                Bairro: {pontoSelecionado.bairro.nome}
              </p>

              {pontoSelecionado.horarioFuncionamento && (
                <p>
                  Horário:{" "}
                  {pontoSelecionado.horarioFuncionamento}
                </p>
              )}
            </div>
          )}
        </fieldset>

        <fieldset disabled={enviando}>
          <legend>Materiais para coleta</legend>

          {!pontoColetaId && (
            <p>
              Selecione um ponto de coleta para
              visualizar os materiais disponíveis.
            </p>
          )}

          {carregandoMateriais && (
            <p role="status">
              Carregando materiais aceitos...
            </p>
          )}

          {erroMateriais && (
            <div role="alert">
              <p>{erroMateriais}</p>

              <button
                type="button"
                onClick={() =>
                  setTentativaMateriais(
                    (anterior) => anterior + 1,
                  )
                }
              >
                Tentar novamente
              </button>
            </div>
          )}

          {pontoColetaId &&
            !carregandoMateriais &&
            !erroMateriais &&
            materiais.length === 0 && (
              <p>
                Este ponto não possui materiais
                ativos disponíveis para coleta.
              </p>
            )}

          {pontoColetaId &&
            !carregandoMateriais &&
            !erroMateriais &&
            materiais.length > 0 && (
              <>
                <p>
                  Selecione somente os materiais
                  aceitos pelo ponto de coleta.
                </p>

                {itens.map((item, indice) => (
                  <div
                    className="solicitacoes-item"
                    key={item.chave}
                  >
                    <h3>Material {indice + 1}</h3>

                    <div className="solicitacoes-campo">
                      <label
                        htmlFor={`material-${item.chave}`}
                      >
                        Material *
                      </label>

                      <select
                        id={`material-${item.chave}`}
                        value={item.materialId}
                        onChange={(evento) =>
                          atualizarItem(
                            item.chave,
                            "materialId",
                            evento.target.value,
                          )
                        }
                        required
                      >
                        <option value="">
                          Selecione um material
                        </option>

                        {materiaisDisponiveis(item).map(
                          (vinculo) => (
                            <option
                              key={vinculo.material.id}
                              value={String(
                                vinculo.material.id,
                              )}
                            >
                              {vinculo.material.nome}
                            </option>
                          ),
                        )}
                      </select>
                    </div>

                    <div className="solicitacoes-campo">
                      <label
                        htmlFor={`quantidade-${item.chave}`}
                      >
                        Quantidade (kg) *
                      </label>

                      <input
                        id={`quantidade-${item.chave}`}
                        type="number"
                        min="0.01"
                        max="99999999.99"
                        step="0.01"
                        value={item.quantidade}
                        onChange={(evento) =>
                          atualizarItem(
                            item.chave,
                            "quantidade",
                            evento.target.value,
                          )
                        }
                        placeholder="0,00"
                        required
                      />
                    </div>

                    <button
                      type="button"
                      className="solicitacoes-btn-remover"
                      disabled={itens.length === 1}
                      onClick={() =>
                        removerItem(item.chave)
                      }
                    >
                      Remover material
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="solicitacoes-btn-adicionar"
                  onClick={adicionarItem}
                  disabled={
                    itens.length >= materiais.length
                  }
                >
                  + Adicionar material
                </button>

                <p className="solicitacoes-total">
                  Quantidade total:{" "}
                  <strong>
                    {quantidadeTotal.toLocaleString(
                      "pt-BR",
                      {
                        maximumFractionDigits: 2,
                      },
                    )}{" "}
                    kg
                  </strong>
                </p>
              </>
            )}
        </fieldset>

        <fieldset disabled={enviando}>
          <legend>Informações adicionais</legend>

          <div className="solicitacoes-campo">
            <label htmlFor="observacao">
              Observações (opcional)
            </label>

            <textarea
              id="observacao"
              value={observacao}
              onChange={(evento) =>
                setObservacao(evento.target.value)
              }
              maxLength={500}
              rows={4}
              placeholder="Informe detalhes adicionais sobre os materiais."
            />

            <small>
              {observacao.length}/500 caracteres
            </small>
          </div>
        </fieldset>

        <div className="solicitacoes-acoes">
          <Link to="/solicitacoes">
            Cancelar
          </Link>

          <button
            type="submit"
            disabled={
              enviando ||
              carregandoPontos ||
              carregandoMateriais ||
              !pontoColetaId ||
              Boolean(erroPontos) ||
              Boolean(erroMateriais) ||
              materiais.length === 0
            }
          >
            {enviando
              ? "Enviando solicitação..."
              : "Solicitar coleta"}
          </button>
        </div>
      </form>
    </section>
  );
}