import { CategoryData } from '../domain/category';
import { CategoryPageView, CategoryView } from '../application/common/views';
import { ListCategoriesQuery } from '../application/list-categories/list-categories.query';
import {
    CategoryPageDto,
    CategoryResponseDto,
    CreateCategoryRequestDto,
} from './product.dto';
import { CategoryStatusCodec } from './category-status-codec';

export const CategoryMapper = {
    toView(dto: CategoryResponseDto): CategoryView {
        return {
            id: dto.id,
            name: dto.name,
            status: CategoryStatusCodec.toStatus(dto.status),
        };
    },

    toPageView(dto: CategoryPageDto): CategoryPageView {
        return {
            content: dto.content.map((item) => CategoryMapper.toView(item)),
            page: dto.page,
            size: dto.size,
            totalElements: dto.totalElements,
            totalPages: dto.totalPages,
        };
    },

    toBody(data: CategoryData): CreateCategoryRequestDto {
        return { name: data.name };
    },

    toListParams(query: ListCategoriesQuery): Record<string, string | number> {
        const params: Record<string, string | number> = { page: query.page, size: query.size };
        if (query.status) {
            params['status'] = CategoryStatusCodec.toApiStatus(query.status);
        }
        return params;
    },
};
