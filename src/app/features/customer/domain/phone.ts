import { DomainError } from './domain-error';

export class Phone {
    private static readonly MIN_DIGITS = 10;
    private static readonly MAX_DIGITS = 13;

    private constructor(readonly value: string) {}

    static of(raw: string): Phone {
        const trimmed = (raw ?? '').trim();
        if (trimmed.length === 0) {
            throw new DomainError('customer.phone.required', 'Telefone é obrigatório.', 'phone');
        }
        const digits = trimmed.replace(/\D/g, '').length;
        if (digits < Phone.MIN_DIGITS || digits > Phone.MAX_DIGITS) {
            throw new DomainError('customer.phone.invalid', 'Telefone inválido.', 'phone');
        }
        return new Phone(trimmed);
    }
}
