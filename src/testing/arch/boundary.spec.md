# Teste negativo de fronteira (equivalente ao ArchUnit)

Prova que o `lint` **falha** ao introduzir uma dependência proibida — o gate automático de
arquitetura do frontend (Sheriff `@softarc/sheriff` + `no-restricted-imports` no domínio).

## O que é barrado

| Violação | Regra que quebra |
|---|---|
| `domain/` importa `@angular/*`, `rxjs` ou qualquer camada | `no-restricted-imports` (pureza do domínio) |
| `presentation/` importa de `infrastructure/` | `@softarc/sheriff/dependency-rule` |
| `application/` importa `infrastructure` | `@softarc/sheriff/dependency-rule` |
| uma feature importa outra feature | `@softarc/sheriff/dependency-rule` (isolamento) |
| deep import de módulo com barrel (`@core/result/*`) | `@softarc/sheriff/encapsulation` |

## Prova manual

1. Em `src/app/features/_example/domain/example.ts`, adicione no topo:
   `import { Component } from '@angular/core';`
2. Rode `npm run lint`.
3. **Esperado**: o ESLint falha apontando a violação de fronteira. Reverta a mudança.

## Prova automatizada (CI)

O script `tools/verify-boundaries.mjs` (npm `verify:boundaries`) cria um arquivo-sonda no
domínio com um import proibido, roda o ESLint e exige que ele **falhe**; depois remove a sonda.
A pipeline de CI executa esse passo — se um dia a fronteira deixar de ser imposta, o CI quebra.
