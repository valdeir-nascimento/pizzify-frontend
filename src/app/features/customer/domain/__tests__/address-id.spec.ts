import { AddressId } from '../address-id';
import { DomainError } from '../domain-error';

describe('AddressId', () => {
    it('cria a partir de um valor não vazio (trim)', () => {
        expect(AddressId.of('  addr-1 ').value).toBe('addr-1');
    });

    it('rejeita valor vazio', () => {
        expect(() => AddressId.of('   ')).toThrowError(DomainError);
    });

    it('compara por valor', () => {
        expect(AddressId.of('a').equals(AddressId.of('a'))).toBe(true);
        expect(AddressId.of('a').equals(AddressId.of('b'))).toBe(false);
    });
});
