/**
 * Flags de BUILD (resolvidas na compilação). O endereço da API e demais parâmetros
 * por ambiente NÃO ficam aqui — vêm de `assets/config.json` em tempo de execução
 * (ver core/config). Este arquivo guarda apenas o que depende do artefato de build.
 */
export const environment = {
    production: true,
} as const;
