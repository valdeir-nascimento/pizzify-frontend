import { DomainError } from './domain-error';

export class Cep {
    private constructor(readonly value: string) {}

    static of(raw: string): Cep {
        const digits = (raw ?? '').replace(/\D/g, '');
        if (digits.length !== 8) {
            throw new DomainError('cep.invalid', 'CEP inválido. Informe 8 dígitos.', 'zipCode');
        }
        return new Cep(digits);
    }
}
