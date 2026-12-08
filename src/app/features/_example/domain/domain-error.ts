/**
 * Violação de invariante do domínio. Na borda (application) vira `NotificationError`.
 * TypeScript puro — sem dependência de framework.
 */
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
