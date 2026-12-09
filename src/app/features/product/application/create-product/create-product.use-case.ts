import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { ProductData } from '../../domain/product';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { UseCase } from '../common/use-case';
import { ProductView } from '../common/views';
import { ProductsGateway } from '../ports/products.gateway';
import { CreateProductCommand } from './create-product.command';

@Injectable()
export class CreateProductUseCase implements UseCase<CreateProductCommand, ProductView> {
    private readonly gateway = inject(ProductsGateway);

    async execute(command: CreateProductCommand): Promise<Result<ProductView>> {
        const validated = captureDomainErrors(() => ProductData.of(command.input));
        if (validated.isFailure()) {
            return Result.failure<ProductView>(validated.notification());
        }
        return this.gateway.create(validated.value());
    }
}
