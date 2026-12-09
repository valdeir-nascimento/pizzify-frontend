import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { ProductView } from '../common/views';
import { ProductsGateway } from '../ports/products.gateway';
import { ReactivateProductCommand } from './reactivate-product.command';

@Injectable()
export class ReactivateProductUseCase implements UseCase<ReactivateProductCommand, ProductView> {
    private readonly gateway = inject(ProductsGateway);

    execute(command: ReactivateProductCommand): Promise<Result<ProductView>> {
        return this.gateway.reactivate(command.id);
    }
}
