import { Cep } from '../cep';
import { DomainError } from '../domain-error';

describe('Cep (VO)', () => {
    it('normaliza CEP com máscara para 8 dígitos', () => {
        expect(Cep.of('01001-000').value).toBe('01001000');
    });

    it('aceita CEP sem máscara', () => {
        expect(Cep.of('01001000').value).toBe('01001000');
    });

    it('remove espaços e caracteres não numéricos', () => {
        expect(Cep.of(' 01001 000 ').value).toBe('01001000');
    });

    it.each(['', '0100100', '010010000', 'abcdefgh', '0100100a'])(
        'rejeita CEP inválido %p',
        (raw) => {
            expect(() => Cep.of(raw)).toThrow(DomainError);
            try {
                Cep.of(raw);
            } catch (error) {
                expect((error as DomainError).code).toBe('cep.invalid');
                expect((error as DomainError).field).toBe('zipCode');
            }
        },
    );
});
