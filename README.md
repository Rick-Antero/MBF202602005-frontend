# Coleta Seletiva — Front-end

Aplicação web em desenvolvimento para consulta de pontos de coleta de recicláveis, materiais aceitos e solicitação de coleta. Consome a API REST do projeto [Coleta Seletiva API](https://github.com/lfernandonassau/MBF202602005).

**Aplicação publicada:** https://mbf202602005-frontend.onrender.com

**API (back-end):** https://coleta-seletiva-api.onrender.com

> Os dois serviços usam o plano gratuito do Render. Depois de um tempo sem uso eles "dormem", e o primeiro acesso pode levar de 30 a 50 segundos.

## Tecnologias

- React 19 + TypeScript
- Vite
- React Router
- Vitest + React Testing Library
- ESLint

## Pré-requisitos

- Node.js 20.19 ou superior
- API do back-end rodando (por padrão em `http://localhost:8080`)

## Como rodar

```bash
npm install
npm run dev
```

A aplicação abre em `http://localhost:5173`.

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```
VITE_API_URL=http://localhost:8080
```

| Variável | Descrição |
|---|---|
| `VITE_API_URL` | Endereço base da API do back-end |

O arquivo `.env` não é versionado. Em produção, configure essa variável no painel da plataforma de deploy, apontando para a URL pública da API. O Vite grava o valor no momento do build, então é preciso publicar de novo depois de alterá-la.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Confere os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Abre a versão de produção localmente |
| `npm test` | Roda a suíte de testes |
| `npm run lint` | Roda o ESLint |

## Como usar o sistema

Acesse https://mbf202602005-frontend.onrender.com. O menu no topo dá acesso às telas. Os dados usados na demonstração são fictícios e vêm da API.

### Início
Apresenta o sistema e leva às demais telas pelo menu.

### Pontos de coleta
1. Clique em **Pontos de coleta** no menu.
2. Use os filtros: **Buscar ponto** (nome ou endereço), **Material aceito**, **Bairro** e **Situação**. **Limpar filtros** volta à lista completa.
3. Para cadastrar um novo ponto, clique em **Cadastrar ponto**, preencha o formulário e salve.

### Materiais
1. Clique em **Materiais** no menu.
2. Use **Buscar por nome** e **Categoria** para filtrar o catálogo.
3. Para cadastrar, clique em **Novo Material**, preencha o formulário e salve.

### Carregamento e erros
Enquanto os dados carregam, a tela mostra um aviso. Se a API não responder, aparece uma mensagem de erro com o botão **Tentar novamente**.

> A listagem e o cadastro dependem da API estar no ar. Sem ela, as telas mostram a mensagem de erro de conexão.

## Estrutura do projeto

```
src/
├── components/   Componentes reutilizáveis (Layout, SearchForm)
├── hooks/        Hooks customizados (useFetch)
├── pages/        Telas da aplicação
├── routes/       Configuração do React Router
├── services/     Comunicação com a API (apiClient)
├── test/         Testes e configuração do Vitest
└── types/        Tipos TypeScript compartilhados
```

## Camada de serviços

Todas as chamadas à API passam por `src/services/apiClient.ts`:

- usa `fetch` com `async/await`;
- envia o token JWT no cabeçalho `Authorization` quando existe;
- confere o status HTTP e, em caso de erro, lança um `ApiError` com `status`, `message` e `fieldErrors`;
- trata a falha de conexão como `ApiError` de status `0`.

```ts
import { api } from '../services/apiClient'

const material = await api<Material>('/api/materiais/1')
```

### Hook `useFetch`

Controla os estados de carregamento, erro e dados, e oferece `refetch` para o "tentar novamente":

```tsx
const { data, loading, error, refetch } = useFetch(() => api<Material[]>('/api/materiais'))
```

## Rotas

As rotas ficam em `src/routes/index.tsx`, todas dentro do layout compartilhado.

| Caminho | Tela |
|---|---|
| `/` | Início |
| `/pontos-coleta` | Pontos de coleta |
| `/materiais` | Catálogo de materiais |
| `*` | Página 404 |

Para adicionar uma tela, crie a página em `src/pages/`, registre a rota em `children` (antes da rota `*`) e inclua o link na lista `links` do `Layout`.

## Acessibilidade e responsividade

- Estrutura semântica (`header`, `nav`, `main`, `footer`);
- link "Pular para o conteúdo" para navegação por teclado;
- foco visível na navegação por teclado;
- campos com `label` associado e mensagens de erro anunciadas por leitores de tela (`role="alert"`);
- layout adaptável a telas pequenas.

## Testes

```bash
npm test
```

A suíte cobre:

- validação de formulário e interação do usuário (`SearchForm`);
- sucesso e erro da API com `fetch` simulado (`apiClient`);
- renderização da página 404.

## Deploy

O front-end está publicado no Render como **Static Site**, em https://mbf202602005-frontend.onrender.com, e atualiza automaticamente a cada alteração na branch `main`.

Configuração usada:

- **Comando de build:** `npm install && npm run build`
- **Pasta de publicação:** `dist`
- **Variável de ambiente:** `VITE_API_URL` com a URL da API em produção
- **Rotas do React Router:** em *Redirects/Rewrites*, regra de `/*` para `/index.html` com ação *Rewrite*, para que endereços como `/materiais` funcionem ao recarregar a página.

No back-end, a variável `CORS_ALLOWED_ORIGINS` precisa conter a URL do front publicado, sem barra no final.

A API foi publicada no Render como **Web Service** (Docker), com banco PostgreSQL do próprio Render. O front aponta para ela pela variável `VITE_API_URL`.

> O arquivo `vercel.json` na raiz é opcional e só é usado se o projeto for publicado na Vercel. No Render, a regra de rotas é configurada no painel.

## Equipe

Projeto acadêmico desenvolvido em grupo. Divisão de responsabilidades:

| Integrante | Responsabilidade |
|---|---|
| Alice | Autenticação, perfis e sessão |
| Matheus | Catálogo de materiais |
| Ricardo | Pontos de coleta e materiais aceitos |
| Victor | Solicitações de coleta |
| João Pedro | Arquitetura do front-end, serviços, rotas, testes e deploy |