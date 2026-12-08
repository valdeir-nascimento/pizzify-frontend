# Molde de uma feature de domínio (015–027)

Toda feature de domínio replica a estrutura do `features/_example/` — Clean Architecture por
feature, espelhando o `pizzify-backend` (`com.pizzify.<contexto>.{domain,application,infrastructure,presentation}`).
As fronteiras são impostas por **Sheriff** (ver `sheriff.config.ts`) e quebram o `lint`/CI.

## Estrutura

```text
features/<dominio>/
├── domain/            # Entities, Value Objects, DomainError, Domain Services — TS puro (sem Angular)
├── application/
│   ├── ports/         # interfaces de saída (classe abstrata = contrato + token de DI)
│   ├── common/        # UseCase/Command/Query, views e helpers compartilhados do contexto
│   └── <feature>/     # casos de uso por ação curta: create, update, get, list, deactivate…
├── infrastructure/    # adapters HTTP (implementam ports), DTOs e mappers DTO↔domínio
├── presentation/      # componentes standalone (container + presentational), view-models (signals)
└── <dominio>.routes.ts  # RAIZ DE COMPOSIÇÃO: vincula porta→adapter e carrega a tela (lazy)
```

## Regras de dependência (apontam ao domínio)

- `domain` → nada externo (sem `@angular/*`, sem `rxjs`, sem outras camadas).
- `application` → `domain` + `@core/result`. Define ports; **não** conhece HTTP nem tela.
- `infrastructure` → `application` (ports) + `domain` + `@core/http`.
- `presentation` → `application` + `domain` + `@shared/ui` + `@core` (leitura). **Nunca** `infrastructure`.
- Uma feature **não** importa outra feature.
- A vinculação `porta → adapter` fica em `<dominio>.routes.ts` (raiz da feature, tag `root`), o
  único lugar que vê `application` e `infrastructure` ao mesmo tempo.

## Convenções (espelham o backend)

- **Context-first**: a pasta da feature é o nome do domínio (inglês, singular). Subpastas de
  `application` por ação curta (`create`, `update`, `get`, `list`, `deactivate`, `common`).
- **Factory Methods**: VOs/Entities nascem válidos via `create/of/from`; construtor privado.
- **`Result<T>` + `Notification`**: casos de uso retornam `Result`; falha previsível é **dado**,
  nunca exceção (use `captureDomainErrors` para traduzir `DomainError` → `Notification`).
- **CQRS**: Command (escrita) e Query (leitura) separados; cada um com seu `UseCase.execute()`.
- **DTO ↔ domínio** por **mapper** explícito; `request.from()` quando houver DTO de entrada.
- **`getFirst()`/`.at(0)`** em vez de índice mágico; **Test Data Builders** nos testes
  (`aX().withX().build()` — ver `src/testing/builders/`).
- Comentários em **pt-BR**; textos de interface via i18n (`@core/i18n`), nunca literais soltos.

## Passo a passo para criar uma feature

1. Crie `features/<dominio>/domain|application|infrastructure|presentation` e o
   `<dominio>.routes.ts`.
2. Modele o domínio (válido por factory), defina a(s) **porta(s)** e os **casos de uso**.
3. Implemente o **adapter HTTP** usando o `HttpGateway` base (`@core/http`) + mapper.
4. Monte a **apresentação** (container + presentational) consumindo os casos de uso e o UI kit.
5. Registre a rota **lazy** na superfície certa em `src/app/app.routes.ts`
   (`loadChildren` → `<dominio>.routes.ts`).
6. Testes nos 3 níveis: unit (Vitest), componente (Testing Library), E2E (Playwright).
7. `npm run lint` (Sheriff) e `npm test` verdes.

## Contratos de referência

- [Arquitetura de feature](../../specs/014-frontend-foundation/contracts/feature-architecture.contract.md)
- [Result/Notification](../../specs/014-frontend-foundation/contracts/result-notification.contract.md)
- [Camada HTTP](../../specs/014-frontend-foundation/contracts/http-layer.contract.md)
- [UI Kit](../../specs/014-frontend-foundation/contracts/ui-kit.contract.md)
