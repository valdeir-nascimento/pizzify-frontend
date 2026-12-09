import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { CategoryPageView } from '../common/views';
import { CategoriesGateway } from '../ports/categories.gateway';
import { ListCategoriesQuery } from './list-categories.query';

@Injectable()
export class ListCategoriesUseCase implements UseCase<ListCategoriesQuery, CategoryPageView> {
    private readonly gateway = inject(CategoriesGateway);

    execute(query: ListCategoriesQuery): Promise<Result<CategoryPageView>> {
        return this.gateway.list(query);
    }
}
