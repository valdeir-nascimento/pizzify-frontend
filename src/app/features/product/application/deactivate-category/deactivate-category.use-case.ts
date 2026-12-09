import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { CategoryView } from '../common/views';
import { CategoriesGateway } from '../ports/categories.gateway';
import { DeactivateCategoryCommand } from './deactivate-category.command';

@Injectable()
export class DeactivateCategoryUseCase implements UseCase<DeactivateCategoryCommand, CategoryView> {
    private readonly gateway = inject(CategoriesGateway);

    execute(command: DeactivateCategoryCommand): Promise<Result<CategoryView>> {
        return this.gateway.deactivate(command.id);
    }
}
