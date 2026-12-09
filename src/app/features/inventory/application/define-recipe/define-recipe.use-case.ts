import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { DomainError } from '../../domain/domain-error';
import { Quantity } from '../../domain/quantity';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { UseCase } from '../common/use-case';
import { RecipeView } from '../common/views';
import { InventoryGateway, RecipeLineInput } from '../ports/inventory.gateway';
import { DefineRecipeCommand } from './define-recipe.command';

@Injectable()
export class DefineRecipeUseCase implements UseCase<DefineRecipeCommand, RecipeView> {
    private readonly gateway = inject(InventoryGateway);

    async execute(command: DefineRecipeCommand): Promise<Result<RecipeView>> {
        const built = captureDomainErrors<readonly RecipeLineInput[]>(() => {
            if (command.items.length === 0) {
                throw new DomainError('inventory.recipe.item.invalid', 'Informe ao menos um insumo.', 'items');
            }
            const seen = new Set<string>();
            return command.items.map((line) => {
                if (!line.stockItemId) {
                    throw new DomainError('inventory.recipe.item.invalid', 'Selecione o insumo.', 'stockItemId');
                }
                if (seen.has(line.stockItemId)) {
                    throw new DomainError('inventory.recipe.item.invalid', 'Insumo repetido na ficha.', 'stockItemId');
                }
                seen.add(line.stockItemId);
                return { stockItemId: line.stockItemId, quantityPerUnit: Quantity.of(line.quantityPerUnit).value };
            });
        });
        if (built.isFailure()) {
            return Result.failure<RecipeView>(built.notification());
        }
        return this.gateway.defineRecipe(command.productId, built.value());
    }
}
