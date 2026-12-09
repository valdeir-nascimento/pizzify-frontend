import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { ProductOptionView } from '../common/views';
import { ProductsLookupGateway } from '../ports/products-lookup.gateway';

@Injectable()
export class ListAvailableProductsUseCase implements UseCase<void, readonly ProductOptionView[]> {
    private readonly gateway = inject(ProductsLookupGateway);

    async execute(): Promise<Result<readonly ProductOptionView[]>> {
        return this.gateway.listAvailable();
    }
}
