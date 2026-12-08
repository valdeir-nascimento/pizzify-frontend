export enum Role {
    CLIENTE = 'CLIENTE',
    ADMINISTRADOR = 'ADMINISTRADOR',
    GERENTE = 'GERENTE',
    ATENDENTE = 'ATENDENTE',
    COZINHA = 'COZINHA',
    ENTREGADOR = 'ENTREGADOR',
}

export const STAFF_ROLES: readonly Role[] = [
    Role.ADMINISTRADOR,
    Role.GERENTE,
    Role.ATENDENTE,
    Role.COZINHA,
];
