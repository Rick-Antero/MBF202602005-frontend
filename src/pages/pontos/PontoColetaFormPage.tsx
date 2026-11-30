import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ApiError } from "../../services/apiClient";
import {
  atualizarPontoColeta,
  buscarPontoColeta,
  criarPontoColeta,
  listarBairrosParaFiltro,
} from "../../services/pontoColetaService";
import type { BairroResponse, PontoColetaPayload } from "../../types/pontoColeta";
import "./pontosColeta.css";

type ErrosDeCampo = Partial<Record<keyof PontoColetaPayload, string>>;

function mensagemErro(erro: unknown, alternativa: string): string {
  return erro instanceof Error ? erro.message : alternativa;
}

export default function PontoColetaFormPage() {
  const { id } = useParams<{ id: string }>();
  const navegar = useNavigate();
  const editando = Boolean(id);
  const [bairros, setBairros] = useState<BairroResponse[]>([]);
  const [nome, setNome] = useState("");
  const [endereco, setEndereco] = useState("");
  const [bairroId, setBairroId] = useState("");
  const [horarioFuncionamento, setHorarioFuncionamento] = useState("");
  const [telefone, setTelefone] = useState("");
  const [ativo, setAtivo] = useState(true);
  const [carregando, setCarregando] = useState(editando);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [errosDeCampo, setErrosDeCampo] = useState<ErrosDeCampo>({});
  const [tentativa, setTentativa] = useState(0);

  const carregarFormulario = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const [listaBairros, ponto] = await Promise.all([
        listarBairrosParaFiltro(),
        id ? buscarPontoColeta(id) : Promise.resolve(null),
      ]);
      setBairros(listaBairros);
      if (ponto) {
        setNome(ponto.nome);
        setEndereco(ponto.endereco);
        setBairroId(String(ponto.bairro.id));
        setHorarioFuncionamento(ponto.horarioFuncionamento ?? "");
        setTelefone((ponto.telefone ?? "").replace(/\D/g, "").slice(0, 11));
        setAtivo(ponto.ativo);
      }
    } catch (erroCarregamento: unknown) {
      setErro(mensagemErro(erroCarregamento, "Não foi possível carregar os dados do formulário."));
    } finally {
      setCarregando(false);
    }
  }, [id]);

  useEffect(() => {
    carregarFormulario();
  }, [carregarFormulario, tentativa]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const novosErros: ErrosDeCampo = {};
    if (!nome.trim()) novosErros.nome = "Informe o nome do ponto.";
    if (!endereco.trim()) novosErros.endereco = "Informe o endereço.";
    if (!bairroId) novosErros.bairroId = "Selecione o bairro.";
    if (
      telefone.trim() &&
      !/^\d{10,11}$/.test(telefone.trim())
    ) {
      novosErros.telefone = "Informe o DDD e um telefone com 10 ou 11 dígitos.";
    }
    if (Object.keys(novosErros).length > 0) {
      setErrosDeCampo(novosErros);
      return;
    }

    const payload: PontoColetaPayload = {
      nome: nome.trim(),
      endereco: endereco.trim(),
      bairroId: Number(bairroId),
      horarioFuncionamento: horarioFuncionamento.trim(),
      telefone: telefone.trim(),
      ativo,
    };

    setSalvando(true);
    setErro(null);
    setErrosDeCampo({});
    try {
      if (id) {
        await atualizarPontoColeta(id, payload);
        navegar(`/pontos-coleta/${id}`, {
          replace: true,
          state: { feedback: "Ponto atualizado. Você pode revisar os materiais aceitos nos detalhes." },
        });
      } else {
        const criado = await criarPontoColeta(payload);
        navegar(`/pontos-coleta/${criado.id}`, {
          replace: true,
          state: { feedback: "Ponto cadastrado. Agora vincule os materiais que ele aceita." },
        });
      }
    } catch (erroSalvamento: unknown) {
      setErro(mensagemErro(erroSalvamento, "Não foi possível salvar o ponto."));
      if (erroSalvamento instanceof ApiError && erroSalvamento.fieldErrors) {
        setErrosDeCampo(
          Object.fromEntries(
            erroSalvamento.fieldErrors.map(({ field, message }) => [field, message]),
          ) as ErrosDeCampo,
        );
      }
      setSalvando(false);
    }
  }

  if (carregando) {
    return <div className="ponto-state" role="status">Carregando formulário…</div>;
  }

  return (
    <section className="ponto-page ponto-form-page" aria-labelledby="titulo-form-ponto">
      <Link className="ponto-back-link" to="/pontos-coleta">
        ← Voltar para os pontos
      </Link>
      <p className="ponto-eyebrow">Cadastro de local</p>
      <h1 id="titulo-form-ponto">{editando ? "Editar ponto" : "Novo ponto de coleta"}</h1>
      <p className="ponto-intro">
        Informe os dados do local. Depois de salvar, você poderá vincular os
        materiais aceitos na página de detalhes do ponto.
      </p>

      {erro && (
        <div className="ponto-alert ponto-alert--error" role="alert">
          <span>{erro}</span>
          {bairros.length === 0 && (
            <button type="button" onClick={() => setTentativa((valor) => valor + 1)}>
              Tentar novamente
            </button>
          )}
        </div>
      )}

      <form className="ponto-form" onSubmit={handleSubmit} noValidate>
        <div className="ponto-form__field">
          <label htmlFor="ponto-nome">Nome do ponto <span aria-hidden="true">*</span></label>
          <input
            id="ponto-nome"
            value={nome}
            onChange={(event) => setNome(event.target.value)}
            maxLength={120}
            required
            aria-invalid={Boolean(errosDeCampo.nome)}
            aria-describedby={errosDeCampo.nome ? "erro-ponto-nome" : undefined}
          />
          {errosDeCampo.nome && <small id="erro-ponto-nome" className="ponto-field-error">{errosDeCampo.nome}</small>}
        </div>

        <div className="ponto-form__field">
          <label htmlFor="ponto-endereco">Endereço <span aria-hidden="true">*</span></label>
          <input
            id="ponto-endereco"
            value={endereco}
            onChange={(event) => setEndereco(event.target.value)}
            maxLength={180}
            required
            aria-invalid={Boolean(errosDeCampo.endereco)}
            aria-describedby={errosDeCampo.endereco ? "erro-ponto-endereco" : undefined}
          />
          {errosDeCampo.endereco && <small id="erro-ponto-endereco" className="ponto-field-error">{errosDeCampo.endereco}</small>}
        </div>

        <div className="ponto-form__field">
          <label htmlFor="ponto-bairro-form">Bairro <span aria-hidden="true">*</span></label>
          <select
            id="ponto-bairro-form"
            value={bairroId}
            onChange={(event) => setBairroId(event.target.value)}
            required
            aria-invalid={Boolean(errosDeCampo.bairroId)}
            aria-describedby={errosDeCampo.bairroId ? "erro-ponto-bairro" : undefined}
          >
            <option value="">Selecione um bairro</option>
            {bairros.map((bairro) => (
              <option key={bairro.id} value={bairro.id}>
                {bairro.nome} — {bairro.cidade}
              </option>
            ))}
          </select>
          {errosDeCampo.bairroId && <small id="erro-ponto-bairro" className="ponto-field-error">{errosDeCampo.bairroId}</small>}
        </div>

        <div className="ponto-form__field">
          <label htmlFor="ponto-horario">Horário de funcionamento</label>
          <input
            id="ponto-horario"
            value={horarioFuncionamento}
            onChange={(event) => setHorarioFuncionamento(event.target.value)}
            maxLength={120}
            placeholder="Ex.: Segunda a sexta, das 8h às 17h"
          />
          {errosDeCampo.horarioFuncionamento && <small className="ponto-field-error">{errosDeCampo.horarioFuncionamento}</small>}
        </div>

        <div className="ponto-form__field">
          <label htmlFor="ponto-telefone">Telefone</label>
          <input
            id="ponto-telefone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            value={telefone}
            onChange={(event) => setTelefone(event.target.value.replace(/\D/g, "").slice(0, 11))}
            maxLength={11}
            placeholder="Ex.: 82999999999"
            aria-invalid={Boolean(errosDeCampo.telefone)}
            aria-describedby={errosDeCampo.telefone ? "erro-ponto-telefone" : undefined}
          />
          {errosDeCampo.telefone && <small id="erro-ponto-telefone" className="ponto-field-error">{errosDeCampo.telefone}</small>}
        </div>

        <div className="ponto-form__field ponto-form__field--checkbox">
          <label htmlFor="ponto-ativo">
            <input
              id="ponto-ativo"
              type="checkbox"
              checked={ativo}
              onChange={(event) => setAtivo(event.target.checked)}
            />
            Ponto ativo
          </label>
        </div>

        <div className="ponto-form__actions">
          <button className="ponto-button ponto-button--primary" type="submit" disabled={salvando}>
            {salvando ? "Salvando…" : editando ? "Salvar alterações" : "Cadastrar ponto"}
          </button>
          <Link className="ponto-button ponto-button--quiet" to="/pontos-coleta">Cancelar</Link>
        </div>
      </form>
    </section>
  );
}
