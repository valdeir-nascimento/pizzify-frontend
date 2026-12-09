import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { ProductPageView } from '../common/views';
import { ProductsGateway } from '../ports/products.gateway';
import { ListProductsQuery } from './list-products.query';

@Injectable()
export class ListProductsUseCase implements UseCase<ListProductsQuery, ProductPageView> {
    private readonly gateway = inject(ProductsGateway);

    execute(query: ListProductsQuery): Promise<Result<ProductPageView>> {
        return this.gateway.list(query);
    }
}
