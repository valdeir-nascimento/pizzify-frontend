import { Query } from '../common/use-case';

export class GetProductQuery implements Query {
    private constructor(readonly id: string) {}

    static of(id: string): GetProductQuery {
        return new GetProductQuery(id);
    }
}
