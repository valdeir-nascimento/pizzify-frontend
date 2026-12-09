import { ProductAvailability } from '../../domain/product-availability';
import { Query } from '../common/use-case';

export class ListProductsQuery implements Query {
    private constructor(
        readonly categoryId: string | null,
        readonly availability: ProductAvailability | null,
        readonly page: number,
        readonly size: number,
    ) {}

    static of(options?: {
        categoryId?: string;
        availability?: ProductAvailability;
        page?: number;
        size?: number;
    }): ListProductsQuery {
        return new ListProductsQuery(
            options?.categoryId ?? null,
            options?.availability ?? null,
            options?.page ?? 0,
            options?.size ?? 20,
        );
    }
}
