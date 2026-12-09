import { CategoryMapper } from '../category.mapper';
import { ProductMapper } from '../product.mapper';
import { CategoryData } from '../../domain/category';
import { ProductData } from '../../domain/product';
import { CategoryStatus } from '../../domain/category-status';
import { ProductAvailability } from '../../domain/product-availability';
import { ListCategoriesQuery } from '../../application/list-categories/list-categories.query';
import { ListProductsQuery } from '../../application/list-products/list-products.query';
import { aCategoryResponseBody, aProductResponseBody } from '@testing/builders/product.builder';

describe('CategoryMapper', () => {
    it('toView traduz status', () => {
        const view = CategoryMapper.toView(aCategoryResponseBody({ status: 'INACTIVE' }));
        expect(view.status).toBe(CategoryStatus.INATIVA);
    });

    it('toBody extrai o nome validado', () => {
        expect(CategoryMapper.toBody(CategoryData.of({ name: 'Pizzas' }))).toEqual({ name: 'Pizzas' });
    });

    it('toListParams inclui status só quando houver', () => {
        expect(CategoryMapper.toListParams(ListCategoriesQuery.of({ page: 1 }))).toEqual({ page: 1, size: 20 });
        expect(
            CategoryMapper.toListParams(ListCategoriesQuery.of({ status: CategoryStatus.ATIVA })),
        ).toMatchObject({ status: 'ACTIVE' });
    });
});

describe('ProductMapper', () => {
    it('toView converte price number → Price e availability', () => {
        const view = ProductMapper.toView(aProductResponseBody({ price: 49.9, availability: 'UNAVAILABLE' }));
        expect(view.price.toReais()).toBe(49.9);
        expect(view.price.format()).toContain('49,90');
        expect(view.availability).toBe(ProductAvailability.INDISPONIVEL);
    });

    it('toBody envia price em reais e omite descrição nula', () => {
        const body = ProductMapper.toBody(
            ProductData.of({ name: 'Calabresa', categoryId: 'cat-1', price: '29,90' }),
        );
        expect(body.price).toBe(29.9);
        expect(body.description).toBeUndefined();
        expect(body.categoryId).toBe('cat-1');
    });

    it('toListParams inclui categoryId/availability quando houver', () => {
        const params = ProductMapper.toListParams(
            ListProductsQuery.of({ categoryId: 'cat-1', availability: ProductAvailability.DISPONIVEL }),
        );
        expect(params).toMatchObject({ categoryId: 'cat-1', availability: 'AVAILABLE', page: 0, size: 20 });
    });
});
