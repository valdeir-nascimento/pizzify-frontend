import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { ProductView } from '../common/views';
import { ProductsGateway } from '../ports/products.gateway';
import { GetProductQuery } from './get-product.query';

@Injectable()
export class GetProductUseCase implements UseCase<GetProductQuery, ProductView> {
    private readonly gateway = inject(ProductsGateway);

    execute(query: GetProductQuery): Promise<Result<ProductView>> {
        return this.gateway.get(query.id);
    }
}
