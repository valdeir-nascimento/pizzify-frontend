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

export class AggregatedDomainError extends DomainError {
    constructor(readonly errors: readonly DomainError[]) {
        super('product.validation_failed', 'Há campos inválidos.');
        this.name = 'AggregatedDomainError';
    }
}
