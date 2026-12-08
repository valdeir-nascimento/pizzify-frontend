import { Email } from '../email';
import { Password } from '../password';
import { AggregatedDomainError, Credentials } from '../credentials';
import { DomainError } from '../domain-error';

describe('Email', () => {
    it('normaliza (trim + minúsculo) quando válido', () => {
        expect(Email.of('  Cliente@Exemplo.COM ').value).toBe('cliente@exemplo.com');
    });

    it('rejeita vazio e formato inválido', () => {
        expect(() => Email.of('')).toThrow(DomainError);
        expect(() => Email.of('sem-arroba')).toThrow(DomainError);
    });
});

describe('Password', () => {
    it('aceita senha com ao menos 8 caracteres', () => {
        expect(Password.of('12345678').value).toBe('12345678');
    });

    it('rejeita ausente e curta', () => {
        expect(() => Password.of('')).toThrow(DomainError);
        expect(() => Password.of('1234567')).toThrow(DomainError);
    });
});

describe('Credentials', () => {
    it('compõe quando ambos válidos', () => {
        const creds = Credentials.of('cliente@exemplo.com', '12345678');
        expect(creds.email.value).toBe('cliente@exemplo.com');
    });

    it('acumula erros de e-mail e senha de uma vez', () => {
        try {
            Credentials.of('invalido', '123');
            throw new Error('deveria ter lançado');
        } catch (error) {
            expect(error).toBeInstanceOf(AggregatedDomainError);
            expect((error as AggregatedDomainError).errors.length).toBe(2);
        }
    });
});
