import { Query } from '../common/use-case';

export class GetAccountQuery implements Query {
    private constructor(readonly id: string) {}

    static of(id: string): GetAccountQuery {
        return new GetAccountQuery(id);
    }
}
