import { Query } from '../common/use-case';

export class GetCustomerQuery implements Query {
    private constructor(readonly id: string) {}

    static of(id: string): GetCustomerQuery {
        return new GetCustomerQuery(id);
    }
}
