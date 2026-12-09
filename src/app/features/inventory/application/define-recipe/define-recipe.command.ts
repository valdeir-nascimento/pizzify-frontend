import { Command } from '../common/use-case';

export interface RecipeLineDraft {
    readonly stockItemId: string;
    readonly quantityPerUnit: number | string;
}

export class DefineRecipeCommand implements Command {
    private constructor(
        readonly productId: string,
        readonly items: readonly RecipeLineDraft[],
    ) {}

    static of(input: { productId: string; items: readonly RecipeLineDraft[] }): DefineRecipeCommand {
        return new DefineRecipeCommand(input.productId, input.items);
    }
}
