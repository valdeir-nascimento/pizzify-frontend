import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { ProductData } from '../domain/product';
import { ProductPageView, ProductView } from '../application/common/views';
import { ProductsGateway } from '../application/ports/products.gateway';
import { ListProductsQuery } from '../application/list-products/list-products.query';
import { ProductPageDto, ProductResponseDto } from './product.dto';
import { ProductMapper } from './product.mapper';

@Injectable()
export class ProductsHttpGateway extends ProductsGateway {
    private readonly http = inject(HttpGateway);

    override async create(data: ProductData): Promise<Result<ProductView>> {
        const result = await this.http.post<ProductResponseDto>('/products', ProductMapper.toBody(data));
        return result.map(ProductMapper.toView);
    }

    override async list(query: ListProductsQuery): Promise<Result<ProductPageView>> {
        const result = await this.http.get<ProductPageDto>('/products', {
            params: ProductMapper.toListParams(query),
        });
        return result.map(ProductMapper.toPageView);
    }

    override async get(id: string): Promise<Result<ProductView>> {
        const result = await this.http.get<ProductResponseDto>(`/products/${id}`);
        return result.map(ProductMapper.toView);
    }

    override async update(id: string, data: ProductData): Promise<Result<ProductView>> {
        const result = await this.http.put<ProductResponseDto>(
            `/products/${id}`,
            ProductMapper.toBody(data),
        );
        return result.map(ProductMapper.toView);
    }

    override async deactivate(id: string): Promise<Result<ProductView>> {
        const result = await this.http.post<ProductResponseDto>(`/products/${id}/deactivate`, {});
        return result.map(ProductMapper.toView);
    }

    override async reactivate(id: string): Promise<Result<ProductView>> {
        const result = await this.http.post<ProductResponseDto>(`/products/${id}/reactivate`, {});
        return result.map(ProductMapper.toView);
    }
}
