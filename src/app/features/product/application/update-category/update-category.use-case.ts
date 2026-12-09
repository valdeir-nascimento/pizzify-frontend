import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { CategoryData } from '../../domain/category';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { UseCase } from '../common/use-case';
import { CategoryView } from '../common/views';
import { CategoriesGateway } from '../ports/categories.gateway';
import { UpdateCategoryCommand } from './update-category.command';

@Injectable()
export class UpdateCategoryUseCase implements UseCase<UpdateCategoryCommand, CategoryView> {
    private readonly gateway = inject(CategoriesGateway);

    async execute(command: UpdateCategoryCommand): Promise<Result<CategoryView>> {
        const validated = captureDomainErrors(() => CategoryData.of(command.input));
        if (validated.isFailure()) {
            return Result.failure<CategoryView>(validated.notification());
        }
        return this.gateway.update(command.id, validated.value());
    }
}
