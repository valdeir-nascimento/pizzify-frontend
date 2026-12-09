import { Result } from '@core/result';
import { CategoryData } from '../../domain/category';
import { CategoryPageView, CategoryView } from '../common/views';
import { ListCategoriesQuery } from '../list-categories/list-categories.query';

export abstract class CategoriesGateway {
    abstract create(data: CategoryData): Promise<Result<CategoryView>>;
    abstract list(query: ListCategoriesQuery): Promise<Result<CategoryPageView>>;
    abstract update(id: string, data: CategoryData): Promise<Result<CategoryView>>;
    abstract deactivate(id: string): Promise<Result<CategoryView>>;
    abstract reactivate(id: string): Promise<Result<CategoryView>>;
}
