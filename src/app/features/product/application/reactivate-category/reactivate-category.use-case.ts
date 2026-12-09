import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { CategoryView } from '../common/views';
import { CategoriesGateway } from '../ports/categories.gateway';
import { ReactivateCategoryCommand } from './reactivate-category.command';

@Injectable()
export class ReactivateCategoryUseCase implements UseCase<ReactivateCategoryCommand, CategoryView> {
    private readonly gateway = inject(CategoriesGateway);

    execute(command: ReactivateCategoryCommand): Promise<Result<CategoryView>> {
        return this.gateway.reactivate(command.id);
    }
}
