import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { CategoryStatus } from '../../domain/category-status';
import { ProductAvailability } from '../../domain/product-availability';
import { UseCase } from '../common/use-case';
import { MenuSectionView, MenuView } from '../common/views';
import { CategoriesGateway } from '../ports/categories.gateway';
import { ProductsGateway } from '../ports/products.gateway';
import { ListCategoriesQuery } from '../list-categories/list-categories.query';
import { ListProductsQuery } from '../list-products/list-products.query';
import { LoadMenuQuery } from './load-menu.query';

@Injectable()
export class LoadMenuUseCase implements UseCase<LoadMenuQuery, MenuView> {
    private static readonly MAX = 100;
    private readonly categories = inject(CategoriesGateway);
    private readonly products = inject(ProductsGateway);

    async execute(): Promise<Result<MenuView>> {
        const categoriesResult = await this.categories.list(
            ListCategoriesQuery.of({ status: CategoryStatus.ATIVA, size: LoadMenuUseCase.MAX }),
        );
        if (categoriesResult.isFailure()) {
            return Result.failure<MenuView>(categoriesResult.notification());
        }
        const productsResult = await this.products.list(
            ListProductsQuery.of({
                availability: ProductAvailability.DISPONIVEL,
                size: LoadMenuUseCase.MAX,
            }),
        );
        if (productsResult.isFailure()) {
            return Result.failure<MenuView>(productsResult.notification());
        }

        const products = productsResult.value().content;
        const sections: MenuSectionView[] = categoriesResult
            .value()
            .content.map((category) => ({
                category,
                products: products.filter((product) => product.categoryId === category.id),
            }))
            .filter((section) => section.products.length > 0);

        return Result.success<MenuView>({ sections });
    }
}
