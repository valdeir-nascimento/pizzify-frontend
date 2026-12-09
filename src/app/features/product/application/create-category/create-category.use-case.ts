import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { CategoryData } from '../../domain/category';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { UseCase } from '../common/use-case';
import { CategoryView } from '../common/views';
import { CategoriesGateway } from '../ports/categories.gateway';
import { CreateCategoryCommand } from './create-category.command';

@Injectable()
export class CreateCategoryUseCase implements UseCase<CreateCategoryCommand, CategoryView> {
    private readonly gateway = inject(CategoriesGateway);

    async execute(command: CreateCategoryCommand): Promise<Result<CategoryView>> {
        const validated = captureDomainErrors(() => CategoryData.of(command.input));
        if (validated.isFailure()) {
            return Result.failure<CategoryView>(validated.notification());
        }
        return this.gateway.create(validated.value());
    }
}
