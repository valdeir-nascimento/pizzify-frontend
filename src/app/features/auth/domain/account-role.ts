export enum AccountRole {
    CLIENTE = 'CLIENTE',
    ATENDENTE = 'ATENDENTE',
    COZINHA = 'COZINHA',
    ENTREGADOR = 'ENTREGADOR',
    GERENTE = 'GERENTE',
    ADMINISTRADOR = 'ADMINISTRADOR',
}

export const PROVISIONABLE_ROLES: readonly AccountRole[] = [
    AccountRole.ATENDENTE,
    AccountRole.COZINHA,
    AccountRole.ENTREGADOR,
    AccountRole.GERENTE,
    AccountRole.ADMINISTRADOR,
];
