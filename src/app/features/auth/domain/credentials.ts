import { DomainError } from './domain-error';
import { Email } from './email';
import { Password } from './password';

export class Credentials {
    private constructor(
        readonly email: Email,
        readonly password: Password,
    ) {}

    static of(emailRaw: string, passwordRaw: string): Credentials {
        const errors: DomainError[] = [];
        let email: Email | undefined;
        let password: Password | undefined;

        try {
            email = Email.of(emailRaw);
        } catch (error) {
            if (error instanceof DomainError) {
                errors.push(error);
            } else {
                throw error;
            }
        }
        try {
            password = Password.of(passwordRaw);
        } catch (error) {
            if (error instanceof DomainError) {
                errors.push(error);
            } else {
                throw error;
            }
        }

        if (errors.length > 0) {
            throw new AggregatedDomainError(errors);
        }
        return new Credentials(email as Email, password as Password);
    }
}

export class AggregatedDomainError extends DomainError {
    constructor(readonly errors: readonly DomainError[]) {
        super('auth.validation.failed', 'Há campos inválidos.');
        this.name = 'AggregatedDomainError';
    }
}
