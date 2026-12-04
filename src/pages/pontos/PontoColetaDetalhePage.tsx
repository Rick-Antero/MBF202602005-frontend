import { type FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  buscarPontoColeta,
  desvincularMaterialAceito,
  excluirPontoColeta,
  listarMateriaisAceitos,
  listarMateriaisParaFiltro,
  vincularMaterialAceito,
} from "../../services/pontoColetaService";
import type { MaterialResponse } from "../../types/material";
import type {
  PontoColetaResponse,
  PontoMaterialResponse,
} from "../../types/pontoColeta";
import "./pontosColeta.css";

function mensagemErro(erro: unknown, alternativa: string): string {
  return erro instanceof Error ? erro.message : alternativa;
}

export default function PontoColetaDetalhePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [ponto, setPonto] = useState<PontoColetaResponse | null>(null);
  const [materiais, setMateriais] = useState<PontoMaterialResponse[]>([]);
  const [catalogo, setCatalogo] = useState<MaterialResponse[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [feedbackPagina, setFeedbackPagina] = useState<string | null>(() => {
    const state = location.state as { feedback?: string } | null;
    return state?.feedback ?? null;
  });
  const [erroMateriais, setErroMateriais] = useState<string | null>(null);
  const [feedbackMateriais, setFeedbackMateriais] = useState<string | null>(null);
  const [materialId, setMaterialId] = useState("");
  const [capacidadeKg, setCapacidadeKg] = useState("");
  const [observacao, setObservacao] = useState("");
  const [salvandoVinculo, setSalvandoVinculo] = useState(false);
  const [alterandoMaterialId, setAlterandoMaterialId] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    let ativo = true;
    if (!id) {
      setErro("O identificador do ponto não foi informado.");
      setCarregando(false);
      return;
    }

    setCarregando(true);
    setErro(null);
    setErroMateriais(null);

    Promise.all([buscarPontoColeta(id), listarMateriaisAceitos(id)])
      .then(([pontoCarregado, materiaisCarregados]) => {
        if (!ativo) return;
        setPonto(pontoCarregado);
        setMateriais(materiaisCarregados);
      })
      .catch((erroCarregamento: unknown) => {
        if (ativo) {
          setErro(mensagemErro(erroCarregamento, "Não foi possível carregar o ponto."));
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    listarMateriaisParaFiltro()
      .then((lista) => {
        if (ativo) setCatalogo(lista.filter((item) => item.ativo !== false));
      })
      .catch((erroCatalogo: unknown) => {
        if (ativo) {
          setErroMateriais(mensagemErro(erroCatalogo, "Não foi possível carregar o catálogo de materiais."));
        }
      });

    return () => {
      ativo = false;
    };
  }, [id]);

  async function handleVincular(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!id || !materialId) {
      setErroMateriais("Selecione um material para vincular.");
      return;
    }

    const capacidade = capacidadeKg.trim() ? Number(capacidadeKg) : null;
    if (capacidade !== null && (!Number.isFinite(capacidade) || capacidade < 0.01)) {
      setErroMateriais("A capacidade deve ser maior que zero.");
      return;
    }

    setSalvandoVinculo(true);
    setErroMateriais(null);
    setFeedbackMateriais(null);
    try {
      const vinculo = await vincularMaterialAceito(id, {
        materialId,
        capacidadeKg: capacidade,
        observacao: observacao.trim(),
      });
      setMateriais((atuais) =>
        [...atuais, vinculo].sort((a, b) => a.material.nome.localeCompare(b.material.nome, "pt-BR")),
      );
      setMaterialId("");
      setCapacidadeKg("");
      setObservacao("");
      setFeedbackMateriais("Material vinculado ao ponto com sucesso.");
    } catch (erroVinculo: unknown) {
      setErroMateriais(mensagemErro(erroVinculo, "Não foi possível vincular o material."));
    } finally {
      setSalvandoVinculo(false);
    }
  }

  async function handleDesvincular(item: PontoMaterialResponse) {
    if (!id) return;
    if (!window.confirm(`Remover ${item.material.nome} dos materiais aceitos por este ponto?`)) return;

    const chave = String(item.material.id);
    setAlterandoMaterialId(chave);
    setErroMateriais(null);
    setFeedbackMateriais(null);
    try {
      await desvincularMaterialAceito(id, item.material.id);
      setMateriais((atuais) => atuais.filter((vinculo) => String(vinculo.material.id) !== chave));
      setFeedbackMateriais("Material removido deste ponto.");
    } catch (erroVinculo: unknown) {
      setErroMateriais(mensagemErro(erroVinculo, "Não foi possível remover o material."));
    } finally {
      setAlterandoMaterialId(null);
    }
  }

  async function handleExcluir() {
    if (!ponto) return;
    if (!window.confirm(`Deseja realmente excluir o ponto "${ponto.nome}"?`)) return;

    setExcluindo(true);
    setErro(null);
    try {
      await excluirPontoColeta(ponto.id);
      navigate("/pontos-coleta", {
        replace: true,
        state: { feedback: `Ponto "${ponto.nome}" excluído com sucesso.` },
      });
    } catch (erroExclusao: unknown) {
      setErro(mensagemErro(erroExclusao, "Não foi possível excluir o ponto."));
      setExcluindo(false);
    }
  }

  const materiaisDisponiveis = catalogo.filter(
    (material) => !materiais.some((item) => String(item.material.id) === String(material.id)),
  );

  return (
    <section className="ponto-page" aria-labelledby="titulo-detalhe-ponto">
      <p className="ponto-eyebrow">Ponto de coleta</p>
      {carregando && <div className="ponto-state" role="status">Carregando detalhes…</div>}
      {!carregando && erro && (
        <div className="ponto-alert ponto-alert--error" role="alert">
          <span>{erro}</span>
          <Link to="/pontos-coleta">Voltar para os pontos</Link>
        </div>
      )}
      {!carregando && !erro && ponto && (
        <>
          {feedbackPagina && (
            <div className="ponto-alert ponto-alert--success" role="status">
              <span>{feedbackPagina}</span>
              <button type="button" onClick={() => setFeedbackPagina(null)}>Fechar</button>
            </div>
          )}
          <header className="ponto-page__header">
            <div>
              <Link className="ponto-back-link" to="/pontos-coleta">
                ← Voltar para os pontos
              </Link>
              <h1 id="titulo-detalhe-ponto">{ponto.nome}</h1>
              <p className="ponto-intro">{ponto.bairro.nome}, {ponto.bairro.cidade}</p>
            </div>
            {isAdmin && <div className="ponto-header-actions">
              <Link className="ponto-button ponto-button--secondary" to={`/pontos-coleta/${ponto.id}/editar`}>
                Editar
              </Link>
              <button
                className="ponto-button ponto-button--danger"
                type="button"
                disabled={excluindo}
                onClick={handleExcluir}
              >
                {excluindo ? "Excluindo…" : "Excluir"}
              </button>
            </div>}
          </header>

          <div className="ponto-detail-grid">
            <article className="ponto-panel">
              <h2>Informações</h2>
              <dl className="ponto-definition-list">
                <div><dt>Endereço</dt><dd>{ponto.endereco}</dd></div>
                <div><dt>Bairro</dt><dd>{ponto.bairro.nome}</dd></div>
                <div><dt>Cidade</dt><dd>{ponto.bairro.cidade}</dd></div>
                <div><dt>Funcionamento</dt><dd>{ponto.horarioFuncionamento || "Não informado"}</dd></div>
                <div><dt>Telefone</dt><dd>{ponto.telefone || "Não informado"}</dd></div>
                <div>
                  <dt>Situação</dt>
                  <dd><span className={`ponto-status ${ponto.ativo ? "is-active" : "is-inactive"}`}>
                    {ponto.ativo ? "Ativo" : "Inativo"}
                  </span></dd>
                </div>
              </dl>
            </article>

            <article className="ponto-panel">
              <div className="ponto-panel__heading">
                <div>
                  <h2>Materiais aceitos</h2>
                  <p>Confira quais materiais podem ser entregues neste local.</p>
                </div>
              </div>
              {erroMateriais && <div className="ponto-alert ponto-alert--error" role="alert">{erroMateriais}</div>}
              {feedbackMateriais && <div className="ponto-alert ponto-alert--success" role="status">{feedbackMateriais}</div>}
              {materiais.length === 0 ? (
                <p className="ponto-muted">Nenhum material está vinculado a este ponto.</p>
              ) : (
                <ul className="ponto-material-list">
                  {materiais.map((item) => (
                    <li key={item.id}>
                      <div>
                        <strong>{item.material.nome}</strong>
                        <span>{item.material.categoria}</span>
                        {item.observacao && <p>{item.observacao}</p>}
                      </div>
                      <div className="ponto-material-list__management">
                        <small>
                          {item.capacidadeKg != null
                            ? `Até ${item.capacidadeKg} kg`
                            : "Capacidade não informada"}
                        </small>
                        {isAdmin && <button
                          className="ponto-button ponto-button--danger"
                          type="button"
                          disabled={alterandoMaterialId === String(item.material.id)}
                          onClick={() => handleDesvincular(item)}
                        >
                          {alterandoMaterialId === String(item.material.id) ? "Removendo…" : "Desvincular"}
                        </button>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {isAdmin && <form className="ponto-material-form" onSubmit={handleVincular}>
                <h3>Adicionar material aceito</h3>
                {catalogo.length === 0 ? (
                  <p className="ponto-muted">
                    Cadastre primeiro um material no <Link to="/materiais/novo">catálogo</Link>.
                  </p>
                ) : materiaisDisponiveis.length === 0 ? (
                  <p className="ponto-muted">Todos os materiais ativos do catálogo já estão vinculados.</p>
                ) : (
                  <>
                    <div className="ponto-material-form__field">
                      <label htmlFor="material-aceito">Material</label>
                      <select
                        id="material-aceito"
                        value={materialId}
                        onChange={(event) => setMaterialId(event.target.value)}
                        required
                      >
                        <option value="">Selecione um material</option>
                        {materiaisDisponiveis.map((material) => (
                          <option key={material.id} value={material.id}>
                            {material.nome} — {material.categoria}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="ponto-material-form__field">
                      <label htmlFor="material-capacidade">Capacidade (kg), opcional</label>
                      <input
                        id="material-capacidade"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={capacidadeKg}
                        onChange={(event) => setCapacidadeKg(event.target.value)}
                        placeholder="Ex.: 50"
                      />
                    </div>
                    <div className="ponto-material-form__field">
                      <label htmlFor="material-observacao">Observação, opcional</label>
                      <input
                        id="material-observacao"
                        maxLength={255}
                        value={observacao}
                        onChange={(event) => setObservacao(event.target.value)}
                        placeholder="Ex.: entregar limpo e seco"
                      />
                    </div>
                    <button className="ponto-button ponto-button--primary" type="submit" disabled={salvandoVinculo || !materialId}>
                      {salvandoVinculo ? "Vinculando…" : "Vincular material"}
                    </button>
                  </>
                )}
              </form>}
            </article>
          </div>
        </>
      )}
    </section>
  );
}
