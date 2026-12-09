import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { ProductView } from '../common/views';
import { ProductsGateway } from '../ports/products.gateway';
import { DeactivateProductCommand } from './deactivate-product.command';

@Injectable()
export class DeactivateProductUseCase implements UseCase<DeactivateProductCommand, ProductView> {
    private readonly gateway = inject(ProductsGateway);

    execute(command: DeactivateProductCommand): Promise<Result<ProductView>> {
        return this.gateway.deactivate(command.id);
    }
}
