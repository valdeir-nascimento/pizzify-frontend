import { TestBed } from '@angular/core/testing';
import { Notification, NotificationError, Result } from '@core/result';
import { ProductAvailability } from '../../domain/product-availability';
import { ProductView } from '../common/views';
import { ProductsGateway } from '../ports/products.gateway';
import { DeactivateProductUseCase } from '../deactivate-product/deactivate-product.use-case';
import { DeactivateProductCommand } from '../deactivate-product/deactivate-product.command';
import { ReactivateProductUseCase } from '../reactivate-product/reactivate-product.use-case';
import { ReactivateProductCommand } from '../reactivate-product/reactivate-product.command';
import { FakeProductsGateway } from './product-use-cases.spec';

describe('Product availability use cases', () => {
    let gateway: FakeProductsGateway;

    beforeEach(() => {
        gateway = new FakeProductsGateway();
        TestBed.configureTestingModule({
            providers: [
                { provide: ProductsGateway, useValue: gateway },
                DeactivateProductUseCase,
                ReactivateProductUseCase,
            ],
        });
    });

    it('desativa → indisponível', async () => {
        const result = await TestBed.inject(DeactivateProductUseCase).execute(
            DeactivateProductCommand.of('prod-1'),
        );
        expect(result.value().availability).toBe(ProductAvailability.INDISPONIVEL);
    });

    it('reativa → disponível', async () => {
        const result = await TestBed.inject(ReactivateProductUseCase).execute(
            ReactivateProductCommand.of('prod-1'),
        );
        expect(result.value().availability).toBe(ProductAvailability.DISPONIVEL);
    });

    it('propaga recusa de estado já atingido', async () => {
        gateway.deactivate = async (): Promise<Result<ProductView>> =>
            Result.failure<ProductView>(
                Notification.create().add(
                    NotificationError.of('product.already_unavailable', 'Já está indisponível.'),
                ),
            );
        const result = await TestBed.inject(DeactivateProductUseCase).execute(
            DeactivateProductCommand.of('prod-1'),
        );
        expect(result.notification().errors[0].code).toBe('product.already_unavailable');
    });
});
