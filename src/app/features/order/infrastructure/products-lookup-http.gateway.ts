import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { ProductOptionView } from '../application/common/views';
import { ProductsLookupGateway } from '../application/ports/products-lookup.gateway';
import { LookupMapper } from './lookup.mapper';
import { ProductLookupPageDto } from './order.dto';

@Injectable()
export class ProductsLookupHttpGateway extends ProductsLookupGateway {
    private readonly http = inject(HttpGateway);

    override async listAvailable(): Promise<Result<readonly ProductOptionView[]>> {
        const result = await this.http.get<ProductLookupPageDto>('/products', {
            params: { availability: 'AVAILABLE', page: 0, size: 100 },
        });
        return result.map((page) => page.content.map(LookupMapper.toProductOption));
    }
}
