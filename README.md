# pizzify-frontend

Frontend do Pizzify — **Angular 22** (standalone, signals, zoneless) com **Clean Architecture por
feature**, espelhando a disciplina do `pizzify-backend`. Esta é a **base arquitetural** (feature
014): shared kernel, design system, camada HTTP, shell com 3 superfícies e um domínio-exemplo que
serve de molde para os domínios 015–027.

## Stack

- Angular 22 + Angular Material 3 (tematização por tokens)
- Sheriff (`@softarc/sheriff`) — fronteiras de módulo (equivalente ao ArchUnit)
- Transloco — i18n pt-BR em runtime
- Vitest + Testing Library + Playwright — testes nos 3 níveis; MSW para simular a API

## Scripts

| Script | Finalidade |
|---|---|
| `npm start` | Dev server (lê `src/assets/config.json`) |
| `npm run build` | Build de produção |
| `npm test` | Unitário + componente (Vitest / Testing Library) |
| `npm run test:ct` | Idem, sem watch (componentes incluídos) |
| `npm run e2e` | E2E (Playwright) |
| `npm run lint` | ESLint + **Sheriff** (fronteiras) + Stylelint |
| `npm run verify:boundaries` | Prova que o lint barra um import proibido no domínio |

## Arquitetura

```text
src/app/
├── core/        # singletons (config, http, result, auth, i18n, error) — não dependem de features
├── shared/ui/   # design system / UI kit (pz-button, pz-input, pz-card, pz-toast, pz-nav…)
├── layouts/     # layouts por superfície (Cliente, Painel, Entregador)
└── features/    # domínios (015–027), um diretório por domínio; _example é o molde
```

Dependências apontam ao domínio: `presentation → application → domain`;
`infrastructure → application (ports)`; `core/` e `shared/` são transversais e **não** dependem de
`features/`. As regras vivem em [`sheriff.config.ts`](./sheriff.config.ts) e quebram o `lint`/CI
quando violadas.

### Superfícies e rotas

- `/` — Cliente (loja) · `/admin` — Painel (equipe/admin, guard por papel) · `/entregador` — Entregador
- `/acesso` — login e auto-registro (público) · `/nao-autorizado` — papel insuficiente.
- Carregamento **lazy** por superfície/domínio; rota inválida → not-found dentro do layout.
- `/ui-kit` — vitrine do design system (dev).

### Autenticação e acesso (feature 027)

- Consome o backend 013 (`identity`): login/auto-registro públicos e gestão de contas (`/admin/contas`,
  só-ADMINISTRADOR). Ativa a camada de auth da 014 com dados reais.
- Sessão por token opaco + papéis (sem decodificar JWT), persistida em `localStorage`; logout é local.
- `requireRoles` desvia ao `/acesso` com `returnUrl` quando não há sessão; 401/403 tratados no
  `errorInterceptor`. Papéis do backend (inglês) são traduzidos por ACL de borda (`role-codec`).

### Clientes (feature 015)

- Consome o backend 001 (`customer`): CRUD + desativação. Duas superfícies sobre os mesmos casos de uso:
  - **Gestão (equipe)** em `/admin/clientes` (`ATENDENTE`/`GERENTE`/`ADMINISTRADOR`): listar (paginado),
    consultar, cadastrar (`/novo`), editar (`/:id/editar`) e desativar. O backend 001 **não reativa**.
  - **Minha conta (cliente)** em `/minha-conta` (`CLIENTE`): autosserviço — completa o próprio cadastro e
    passa a ver/editar os dados.
- Status do backend (`ACTIVE/INACTIVE`) traduzido por ACL de borda (`status-codec`) para `ATIVO/INATIVO`.
- O backend 001 não liga `identity`↔`customer` nem tem endpoint "meus dados"; o vínculo conta↔cliente é
  **local** (`CustomerLinkStore`: mapa `subject→customerId` em `localStorage`).

### Endereços de entrega (feature 016)

- Consome o backend 002 (`customer-addresses`, sub-recursos do cliente): listar, adicionar, editar
  (preservando id), remover (nunca o último) e definir padrão. Vive dentro de `features/customer`.
- Componente reutilizável `address-manager`, embutido nas duas superfícies: detalhe do cliente
  (`/admin/clientes/:id`, equipe) e `/minha-conta` (cliente).
- As invariantes (≥ 1 endereço, exatamente 1 padrão, promoção automática) são do backend; a UI recarrega e
  reflete após cada operação, e só previne a remoção do único endereço. Autopreenchimento por CEP (ViaCEP)
  é a feature 017.

### Autopreenchimento por CEP (feature 017)

- Ação opcional "Buscar CEP" no subformulário do `address-manager` (adicionar/editar), servindo as duas
  superfícies sem rotas novas. Consome o endpoint do próprio backend Pizzify (`GET /cep/{cep}`, feature 003),
  que isola o ViaCEP por ACL server-side — o navegador nunca fala com o ViaCEP.
- VO `Cep` valida/normaliza 8 dígitos **antes** de consultar; a busca preenche logradouro, bairro, cidade e
  UF (sugestão editável) e nunca toca número/complemento.
- Degradação graciosa: formato inválido (local), CEP não encontrado (404), fonte indisponível (503) e
  timeout exibem mensagem e mantêm o cadastro manual da 016 intacto. Vive dentro de `features/customer`.

### Cardápio (feature 018)

- Bounded context próprio `features/product` (independente de `customer`; o Sheriff isola features entre si),
  consumindo o backend 004 (product-catalog) sem alterá-lo. Duas superfícies:
  - **Gestão (equipe)** em `/admin/cardapio` (guarda ATENDENTE/GERENTE/ADMINISTRADOR): CRUD de produtos
    (`/admin/cardapio`, `.../novo`, `.../:id/editar`) e de categorias (`/admin/cardapio/categorias`), além de
    alternar disponibilidade do produto e ativar/desativar categoria.
  - **Vitrine (cliente)** em `/cardapio` (rota pública, sob a raiz cliente): somente leitura, agrupa os
    produtos disponíveis por categoria ativa; categorias sem produtos disponíveis são omitidas.
- Domínio: VO `Price` (centavos inteiros, aceita "39,90"/"39.90"/39.9, formata em BRL), `CategoryName`,
  `ProductName`, `ProductDescription`; enums `CategoryStatus` (ATIVA/INATIVA) e `ProductAvailability`
  (DISPONIVEL/INDISPONIVEL) traduzidos na borda por codecs (`ACTIVE↔ATIVA`, `AVAILABLE↔DISPONIVEL`),
  espelhando o status-codec da 015.
- `LoadMenuUseCase` compõe duas leituras (categorias ativas + produtos disponíveis, `size=100`) e monta as
  seções, já que o produto carrega apenas `categoryId`. Desativar categoria com produtos associados é
  bloqueado pelo backend (`category.has_products`) e refletido como mensagem.

## Configuração por ambiente (sem recompilar)

`src/assets/config.json` é lido no bootstrap e exposto como `AppConfig` (injetável, somente leitura).
Troque o arquivo no deploy por ambiente (veja `config.prod.example.json` / `config.homolog.example.json`)
para mudar `apiBaseUrl` **sem rebuild**. Flags de build ficam em `src/environments/`.

## Como adicionar um domínio

Siga o molde em [`docs/feature-template.md`](./docs/feature-template.md) e o
[`features/_example/`](./src/app/features/_example/). Resumo: crie as 4 camadas + a raiz de
composição `<dominio>.routes.ts` (vincula porta→adapter), registre a rota lazy na superfície certa e
cubra com testes nos 3 níveis.

## Tema e tokens

Fonte única da aparência em [`src/styles/tokens.scss`](./src/styles/tokens.scss) (claro/escuro por
`[data-theme]`). Componentes consomem **apenas tokens** (0 cor fixa fora de `tokens.scss`, garantido
por Stylelint). Fonte **Plus Jakarta Sans** self-hosted.
