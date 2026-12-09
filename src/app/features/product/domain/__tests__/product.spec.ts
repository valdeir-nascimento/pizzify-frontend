import { ProductName } from '../product-name';
import { ProductDescription } from '../product-description';
import { ProductData } from '../product';
import { AggregatedDomainError, DomainError } from '../domain-error';

describe('ProductName (VO)', () => {
    it('aceita válido / rejeita vazio e fora do tamanho', () => {
        expect(ProductName.of(' Margherita ').value).toBe('Margherita');
        expect(() => ProductName.of('')).toThrow(DomainError);
        expect(() => ProductName.of('x'.repeat(121))).toThrow(/entre 2 e 120/);
    });
});

describe('ProductDescription (VO)', () => {
    it('vazio vira null; acima de 500 rejeita', () => {
        expect(ProductDescription.of('').value).toBeNull();
        expect(ProductDescription.of('  texto  ').value).toBe('texto');
        expect(() => ProductDescription.of('x'.repeat(501))).toThrow(/500/);
    });
});

describe('ProductData', () => {
    const VALID = { name: 'Margherita', description: 'Clássica', categoryId: 'cat-1', price: 39.9 };

    it('cria a partir de dados válidos', () => {
        const data = ProductData.of(VALID);
        expect(data.name).toBe('Margherita');
        expect(data.description).toBe('Clássica');
        expect(data.categoryId).toBe('cat-1');
        expect(data.price.toReais()).toBe(39.9);
    });

    it('acumula todos os erros (nome, categoria, preço)', () => {
        let captured: AggregatedDomainError | null = null;
        try {
            ProductData.of({ name: '', description: '', categoryId: '', price: 0 });
        } catch (error) {
            captured = error as AggregatedDomainError;
        }
        const fields = captured?.errors.map((e) => e.field);
        expect(fields).toContain('name');
        expect(fields).toContain('categoryId');
        expect(fields).toContain('price');
    });
});
