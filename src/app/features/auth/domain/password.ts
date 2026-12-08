import { DomainError } from './domain-error';

export class Password {
    private static readonly MIN = 8;

    private constructor(readonly value: string) {}

    static of(raw: string): Password {
        const value = raw ?? '';
        if (value.length === 0) {
            throw new DomainError('auth.password.required', 'Informe a senha.', 'password');
        }
        if (value.length < Password.MIN) {
            throw new DomainError(
                'auth.password.tooShort',
                `A senha deve ter ao menos ${Password.MIN} caracteres.`,
                'password',
            );
        }
        return new Password(value);
    }
}
