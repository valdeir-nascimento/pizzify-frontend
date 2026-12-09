import { CategoryName } from '../category-name';
import { CategoryData } from '../category';
import { AggregatedDomainError, DomainError } from '../domain-error';

describe('CategoryName (VO)', () => {
    it('aceita nome válido com trim', () => {
        expect(CategoryName.of('  Pizzas  ').value).toBe('Pizzas');
    });

    it('rejeita nome vazio', () => {
        expect(() => CategoryName.of('   ')).toThrow(DomainError);
    });

    it('rejeita nome curto/longo', () => {
        expect(() => CategoryName.of('A')).toThrow(/entre 2 e 60/);
        expect(() => CategoryName.of('x'.repeat(61))).toThrow(/entre 2 e 60/);
    });
});

describe('CategoryData', () => {
    it('cria a partir de nome válido', () => {
        expect(CategoryData.of({ name: 'Bebidas' }).name).toBe('Bebidas');
    });

    it('acumula erros em AggregatedDomainError', () => {
        expect(() => CategoryData.of({ name: '' })).toThrow(AggregatedDomainError);
        let captured: AggregatedDomainError | null = null;
        try {
            CategoryData.of({ name: '' });
        } catch (error) {
            captured = error as AggregatedDomainError;
        }
        expect(captured?.errors[0].field).toBe('name');
    });
});
