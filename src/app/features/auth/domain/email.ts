import { DomainError } from './domain-error';

export class Email {
    // Validação pragmática de formato: algo@algo.dominio, sem espaços.
    private static readonly PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    private constructor(readonly value: string) {}

    static of(raw: string): Email {
        const normalized = (raw ?? '').trim().toLowerCase();
        if (normalized.length === 0) {
            throw new DomainError('auth.email.required', 'Informe o e-mail.', 'email');
        }
        if (!Email.PATTERN.test(normalized)) {
            throw new DomainError('auth.email.invalid', 'Informe um e-mail válido.', 'email');
        }
        return new Email(normalized);
    }

    equals(other: Email): boolean {
        return this.value === other.value;
    }
}
