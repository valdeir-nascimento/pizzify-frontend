import { Query } from '../common/use-case';

export class GetOrderQuery implements Query {
    private constructor(readonly id: string) {}

    static of(id: string): GetOrderQuery {
        return new GetOrderQuery(id);
    }
}
