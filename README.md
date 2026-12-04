# Coleta Seletiva — Front-end

Aplicação web para encontrar pontos de coleta em Maceió e consultar os materiais recebidos em cada local. O front-end consome a API REST do projeto [Coleta Seletiva API](https://github.com/lfernandonassau/MBF202602005).

## Funcionalidades

- Cadastro de conta e login com autenticação JWT.
- Sessão mantida após recarregar a página e opção para sair da conta.
- Consulta paginada de pontos de coleta, com filtros por nome/endereço, bairro, material aceito e situação.
- Detalhes do ponto, incluindo endereço, funcionamento, telefone e materiais aceitos, com capacidade e observações quando informadas.
- Catálogo de materiais com pesquisa por nome e categoria e tela de detalhes.
- Solicitação de coleta escolhendo um ponto e os materiais aceitos por ele; lista e detalhes para acompanhar os pedidos.
- Acompanhamento das solicitações nos estados Pendente, Confirmada, Coletada e Cancelada, respeitando as transições permitidas.
- Cadastro, edição e exclusão de pontos, vínculos de materiais aceitos e materiais disponíveis para contas `ADMIN`.
- Rotas privadas para usuários autenticados e feedback quando a sessão expira ou o perfil não tem permissão.
- Layout responsivo, labels associados aos campos, navegação por teclado e foco visível.

Contas criadas pelo cadastro recebem o perfil `USER`. Para habilitar ações administrativas, uma conta deve receber o perfil `ADMIN` no banco; veja as instruções no [README da API](https://github.com/lfernandonassau/MBF202602005/blob/fix/security-required-jwt-secret/README.md#banco-de-dados-e-carga-inicial). A API também valida as permissões, portanto ocultar botões no front-end não substitui a segurança do back-end.

## Tecnologias

- React 19 e TypeScript
- Vite
- React Router
- Vitest e React Testing Library
- ESLint

## Pré-requisitos

- Node.js 20.19 ou superior
- API do back-end em execução, normalmente em `http://localhost:8080`
- PostgreSQL configurado para a API

## Executar localmente

1. Inicie o PostgreSQL e a API seguindo o [README do back-end](https://github.com/lfernandonassau/MBF202602005/blob/fix/security-required-jwt-secret/README.md).
2. Nesta pasta do front-end, instale as dependências e inicie o Vite:

```bash
npm install
npm run dev
```

3. Acesse <http://localhost:5173>.
4. Crie uma conta em **Criar conta** ou entre com uma conta existente. O cadastro público cria uma conta `USER`; para testar operações administrativas, use uma conta promovida a `ADMIN` conforme o [README do back-end](https://github.com/lfernandonassau/MBF202602005/blob/fix/security-required-jwt-secret/README.md#promover-uma-conta-de-demonstra%C3%A7%C3%A3o-para-admin) e faça login novamente.

### Endereço da API

Por padrão, o front-end usa `http://localhost:8080`. Para usar outro endereço, crie `.env` na raiz do front:

```env
VITE_API_URL=http://localhost:8080
```

Em produção, configure `VITE_API_URL` na plataforma de deploy com a URL pública da API. O back-end deve permitir a origem do site na configuração de CORS.

**Aplicação publicada:** https://mbf202602005-frontend.onrender.com

**API:** https://coleta-seletiva-api.onrender.com

Os serviços usam o plano gratuito do Render e podem levar de 30 a 50 segundos para responder após um período sem uso.

## Rotas principais

| Caminho | Acesso | Tela |
|---|---|---|
| `/` | Público | Página inicial |
| `/login` | Visitante | Entrar |
| `/cadastro` | Visitante | Criar conta |
| `/pontos-coleta` | Autenticado | Lista e filtros de pontos |
| `/pontos-coleta/:id` | Autenticado | Detalhes do ponto e materiais aceitos |
| `/pontos-coleta/novo` | `ADMIN` | Cadastrar ponto |
| `/pontos-coleta/:id/editar` | `ADMIN` | Editar ponto |
| `/materiais` | Autenticado | Catálogo e filtros de materiais |
| `/materiais/:id` | Autenticado | Detalhes do material |
| `/materiais/novo` | `ADMIN` | Cadastrar material |
| `/materiais/:id/editar` | `ADMIN` | Editar material |
| `/solicitacoes` | Autenticado | Listar e acompanhar solicitações |
| `/solicitacoes/nova` | Autenticado | Criar solicitação de coleta |
| `/solicitacoes/:id` | Autenticado | Ver detalhes e acompanhar o status |
| Qualquer rota não encontrada | Público | Página 404 |

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia o servidor local |
| `npm run build` | Verifica os tipos e gera `dist/` |
| `npm run preview` | Pré-visualiza a versão de produção |
| `npm run test` | Executa a suíte Vitest |
| `npm run lint` | Executa o ESLint |

## Estrutura

```text
src/
├── components/   Layout, navegação e proteção de rotas
├── context/      Estado da sessão e reducer de autenticação
├── hooks/        Hooks compartilhados
├── pages/        Telas de início, autenticação, materiais, pontos e solicitações
├── routes/       Configuração do React Router
├── services/     Chamadas HTTP para a API
├── test/         Testes e configuração do Vitest
└── types/        Tipos TypeScript compartilhados
```

## Testes e qualidade

```bash
npm run test
npm run lint
npm run build
```

## Deploy

O comando `npm run build` gera a pasta `dist/`. Configure a plataforma para servir essa pasta e redirecionar as rotas do React Router para `index.html`, para permitir recarregar páginas como `/pontos-coleta/1`. Defina `VITE_API_URL` para a URL pública da API e configure o CORS do back-end para aceitar a origem publicada do front.

### Publicação no Render

Aplicação: https://mbf202602005-frontend.onrender.com
API: https://coleta-seletiva-api.onrender.com

O front-end é publicado como Static Site, com build `npm install && npm run build` e pasta `dist`. Configure `VITE_API_URL` com a URL da API e uma regra de rewrite de `/*` para `/index.html` para permitir recarregar as rotas. No back-end, `CORS_ALLOWED_ORIGINS` deve conter a URL publicada do front. Os serviços gratuitos do Render podem levar de 30 a 50 segundos para responder após um período sem uso.
