import { Query } from '../common/use-case';

export class GetRecipeQuery implements Query {
    private constructor(readonly productId: string) {}

    static of(productId: string): GetRecipeQuery {
        return new GetRecipeQuery(productId);
    }
}
