import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

export interface MaterialPayload {
  nome: string;
  categoria: string;
  descricao: string;
  ativo: boolean;
}

interface MaterialResponse extends MaterialPayload {
  id: number | string;
}

const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:8080";

const CATEGORIAS = [
  { value: "PLÁSTICO", label: "Plástico" },
  { value: "PAPEL", label: "Papel" },
  { value: "VIDRO", label: "Vidro" },
  { value: "METAL", label: "Metal" },
  { value: "ORGÂNICO", label: "Orgânico" },
  { value: "ELETRÔNICO", label: "Eletrônico" },
];

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function MaterialFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdicao = Boolean(id);

  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("PLÁSTICO");
  const [descricao, setDescricao] = useState("");
  const [ativo, setAtivo] = useState(true);

  const [carregandoDados, setCarregandoDados] = useState(isEdicao);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregarMaterialParaEdicao = useCallback(async () => {
    if (!id) return;

    setCarregandoDados(true);
    setErro(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/materiais/${id}`, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Material não encontrado para edição.");
        }
        if (response.status >= 500) {
          throw new Error("Não foi possível conectar ao servidor");
        }
        throw new Error(
          `Erro ao carregar material (HTTP ${response.status}).`
        );
      }

      const data: MaterialResponse = await response.json();
      setNome(data.nome ?? "");
      setCategoria(data.categoria ?? "PLÁSTICO");
      setDescricao(data.descricao ?? "");
      setAtivo(typeof data.ativo === "boolean" ? data.ativo : true);
    } catch (err) {
      if (err instanceof TypeError) {
        setErro("Não foi possível conectar ao servidor");
      } else {
        setErro(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar os dados do material."
        );
      }
    } finally {
      setCarregandoDados(false);
    }
  }, [id]);

  useEffect(() => {
    if (isEdicao) {
      carregarMaterialParaEdicao();
    } else {
      setCarregandoDados(false);
    }
  }, [isEdicao, carregarMaterialParaEdicao]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nomeLimpo = nome.trim();
    if (!nomeLimpo) {
      setErro("Informe o nome do material.");
      return;
    }

    setSalvando(true);
    setErro(null);

    const payload: MaterialPayload = {
      nome: nomeLimpo,
      categoria,
      descricao: descricao.trim(),
      ativo,
    };

    const url = isEdicao
      ? `${API_BASE_URL}/api/materiais/${id}`
      : `${API_BASE_URL}/api/materiais`;
    const method = isEdicao ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        if (response.status >= 500) {
          throw new Error("Não foi possível conectar ao servidor");
        }
        throw new Error(
          `Erro ao ${isEdicao ? "atualizar" : "cadastrar"} material (HTTP ${response.status}).`
        );
      }

      navigate("/materiais", { replace: true });
    } catch (err) {
      if (err instanceof TypeError) {
        setErro("Não foi possível conectar ao servidor");
      } else {
        setErro(
          err instanceof Error
            ? err.message
            : `Não foi possível ${isEdicao ? "atualizar" : "cadastrar"} o material.`
        );
      }
      setSalvando(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#141716] text-slate-900">
      <header className="bg-[#181b1a] text-white border-b border-white/10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="font-bold text-lg tracking-tight text-white">
            Coleta Seletiva
          </Link>
          <nav
            aria-label="Navegação principal"
            className="flex items-center gap-5 text-sm"
          >
            <Link
              to="/"
              className="text-slate-300 hover:text-white transition-colors"
            >
              Início
            </Link>
            <Link
              to="/pontos"
              className="text-slate-300 hover:text-white transition-colors"
            >
              Pontos de coleta
            </Link>
            <Link
              to="/materiais"
              aria-current="page"
              className="text-emerald-400 font-semibold"
            >
              Materiais
            </Link>
          </nav>
        </div>
      </header>

      <section
        aria-labelledby="titulo-form-material"
        className="bg-gradient-to-b from-[#0b2b1d] to-[#11241c] text-white py-8 px-4 border-b border-emerald-950"
      >
        <div className="max-w-3xl mx-auto">
          <Link
            to="/materiais"
            className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-300 hover:text-emerald-200 mb-2"
          >
            ← Voltar para a listagem
          </Link>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400 mb-1">
            Gerenciamento do catálogo
          </p>
          <h1
            id="titulo-form-material"
            className="text-3xl font-bold tracking-tight mb-2"
          >
            {isEdicao ? "Editar material" : "Novo material"}
          </h1>
          <p className="text-sm text-emerald-100/80 max-w-xl leading-relaxed">
            {isEdicao
              ? "Atualize as informações e a disponibilidade do material selecionado."
              : "Cadastre um novo tipo de material para compor o catálogo da coleta seletiva."}
          </p>
        </div>
      </section>

      <main className="flex-1 py-6 px-4 space-y-4 max-w-3xl w-full mx-auto">
        {carregandoDados && (
          <div
            role="status"
            className="rounded-xl bg-amber-50/95 border border-amber-200 px-4 py-3.5 text-amber-950"
          >
            <p className="text-sm font-semibold">
              Carregando dados do material...
            </p>
          </div>
        )}

        {!carregandoDados && erro && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3.5 text-rose-950 space-y-1.5"
          >
            <p className="text-sm font-semibold">{erro}</p>
            {isEdicao && !nome && (
              <button
                type="button"
                onClick={carregarMaterialParaEdicao}
                className="text-sm font-semibold text-rose-700 underline hover:text-rose-800"
              >
                Tentar carregar novamente
              </button>
            )}
          </div>
        )}

        {!carregandoDados && (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4"
          >
            <div>
              <label
                htmlFor="material-nome"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Nome
              </label>
              <input
                id="material-nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Garrafa PET"
                maxLength={100}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="material-categoria"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Categoria
              </label>
              <select
                id="material-categoria"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              >
                {CATEGORIAS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="material-descricao"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Descrição
              </label>
              <textarea
                id="material-descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex.: Embalagens plásticas limpas e secas"
                maxLength={255}
                rows={3}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="pt-1">
              <label
                htmlFor="material-ativo"
                className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-800 cursor-pointer"
              >
                <input
                  id="material-ativo"
                  type="checkbox"
                  checked={ativo}
                  onChange={(e) => setAtivo(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                />
                Material ativo
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={salvando}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white px-4 py-2.5 text-sm font-semibold transition-colors"
              >
                {salvando
                  ? "Salvando..."
                  : isEdicao
                    ? "Salvar alterações"
                    : "Cadastrar material"}
              </button>
              <Link
                to="/materiais"
                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-4 py-2.5 text-sm font-medium transition-colors"
              >
                Cancelar
              </Link>
            </div>
          </form>
        )}
      </main>

      <footer className="py-5 px-4 text-center text-xs text-slate-400 border-t border-white/10">
        Coleta Seletiva — projeto acadêmico
      </footer>
    </div>
  );
}

export default MaterialFormPage;