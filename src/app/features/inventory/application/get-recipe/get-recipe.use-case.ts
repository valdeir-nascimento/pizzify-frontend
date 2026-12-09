import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { RecipeView } from '../common/views';
import { InventoryGateway } from '../ports/inventory.gateway';
import { GetRecipeQuery } from './get-recipe.query';

@Injectable()
export class GetRecipeUseCase implements UseCase<GetRecipeQuery, RecipeView | null> {
    private readonly gateway = inject(InventoryGateway);

    async execute(query: GetRecipeQuery): Promise<Result<RecipeView | null>> {
        return this.gateway.getRecipe(query.productId);
    }
}
