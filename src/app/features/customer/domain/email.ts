import { DomainError } from './domain-error';

export class Email {
    private static readonly PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    private constructor(readonly value: string) {}

    static of(raw: string): Email {
        const normalized = (raw ?? '').trim().toLowerCase();
        if (normalized.length === 0) {
            throw new DomainError('customer.email.required', 'E-mail é obrigatório.', 'email');
        }
        if (!Email.PATTERN.test(normalized)) {
            throw new DomainError('customer.email.invalid', 'E-mail inválido.', 'email');
        }
        return new Email(normalized);
    }

    equals(other: Email): boolean {
        return this.value === other.value;
    }
}
