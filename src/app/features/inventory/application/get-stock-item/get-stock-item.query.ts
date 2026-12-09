import { Query } from '../common/use-case';

export class GetStockItemQuery implements Query {
    private constructor(readonly id: string) {}

    static of(id: string): GetStockItemQuery {
        return new GetStockItemQuery(id);
    }
}
