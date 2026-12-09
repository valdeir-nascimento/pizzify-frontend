/** Erro de domínio do estoque: código de negócio + mensagem + campo opcional. */
export class DomainError extends Error {
    constructor(
        readonly code: string,
        message: string,
        readonly field?: string,
    ) {
        super(message);
        this.name = 'DomainError';
    }
}

/** Agrega múltiplos erros de domínio (validação acumulável). */
export class AggregatedDomainError extends DomainError {
    constructor(readonly errors: readonly DomainError[]) {
        super('inventory.validation_failed', 'Há campos inválidos.');
        this.name = 'AggregatedDomainError';
    }
}
