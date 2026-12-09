import { Injectable, inject } from '@angular/core';
import { HttpGateway } from '@core/http/http-gateway';
import { Result } from '@core/result';
import { CategoryData } from '../domain/category';
import { CategoryPageView, CategoryView } from '../application/common/views';
import { CategoriesGateway } from '../application/ports/categories.gateway';
import { ListCategoriesQuery } from '../application/list-categories/list-categories.query';
import { CategoryPageDto, CategoryResponseDto } from './product.dto';
import { CategoryMapper } from './category.mapper';

@Injectable()
export class CategoriesHttpGateway extends CategoriesGateway {
    private readonly http = inject(HttpGateway);

    override async create(data: CategoryData): Promise<Result<CategoryView>> {
        const result = await this.http.post<CategoryResponseDto>('/categories', CategoryMapper.toBody(data));
        return result.map(CategoryMapper.toView);
    }

    override async list(query: ListCategoriesQuery): Promise<Result<CategoryPageView>> {
        const result = await this.http.get<CategoryPageDto>('/categories', {
            params: CategoryMapper.toListParams(query),
        });
        return result.map(CategoryMapper.toPageView);
    }

    override async update(id: string, data: CategoryData): Promise<Result<CategoryView>> {
        const result = await this.http.put<CategoryResponseDto>(
            `/categories/${id}`,
            CategoryMapper.toBody(data),
        );
        return result.map(CategoryMapper.toView);
    }

    override async deactivate(id: string): Promise<Result<CategoryView>> {
        const result = await this.http.post<CategoryResponseDto>(`/categories/${id}/deactivate`, {});
        return result.map(CategoryMapper.toView);
    }

    override async reactivate(id: string): Promise<Result<CategoryView>> {
        const result = await this.http.post<CategoryResponseDto>(`/categories/${id}/reactivate`, {});
        return result.map(CategoryMapper.toView);
    }
}
