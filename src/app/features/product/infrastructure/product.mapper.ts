import { Price } from '../domain/price';
import { ProductData } from '../domain/product';
import { ProductPageView, ProductView } from '../application/common/views';
import { ListProductsQuery } from '../application/list-products/list-products.query';
import {
    CreateProductRequestDto,
    ProductPageDto,
    ProductResponseDto,
} from './product.dto';
import { AvailabilityCodec } from './availability-codec';

export const ProductMapper = {
    toView(dto: ProductResponseDto): ProductView {
        return {
            id: dto.id,
            name: dto.name,
            description: dto.description ?? null,
            categoryId: dto.categoryId,
            price: Price.of(dto.price),
            availability: AvailabilityCodec.toAvailability(dto.availability),
        };
    },

    toPageView(dto: ProductPageDto): ProductPageView {
        return {
            content: dto.content.map((item) => ProductMapper.toView(item)),
            page: dto.page,
            size: dto.size,
            totalElements: dto.totalElements,
            totalPages: dto.totalPages,
        };
    },

    toBody(data: ProductData): CreateProductRequestDto {
        return {
            name: data.name,
            description: data.description ?? undefined,
            categoryId: data.categoryId,
            price: data.price.toReais(),
        };
    },

    toListParams(query: ListProductsQuery): Record<string, string | number> {
        const params: Record<string, string | number> = { page: query.page, size: query.size };
        if (query.categoryId) {
            params['categoryId'] = query.categoryId;
        }
        if (query.availability) {
            params['availability'] = AvailabilityCodec.toApiAvailability(query.availability);
        }
        return params;
    },
};
