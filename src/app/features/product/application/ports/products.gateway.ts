import { Result } from '@core/result';
import { ProductData } from '../../domain/product';
import { ProductPageView, ProductView } from '../common/views';
import { ListProductsQuery } from '../list-products/list-products.query';

export abstract class ProductsGateway {
    abstract create(data: ProductData): Promise<Result<ProductView>>;
    abstract list(query: ListProductsQuery): Promise<Result<ProductPageView>>;
    abstract get(id: string): Promise<Result<ProductView>>;
    abstract update(id: string, data: ProductData): Promise<Result<ProductView>>;
    abstract deactivate(id: string): Promise<Result<ProductView>>;
    abstract reactivate(id: string): Promise<Result<ProductView>>;
}
