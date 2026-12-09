import { Query } from '../common/use-case';

export class ListAddressesQuery implements Query {
    private constructor(readonly customerId: string) {}

    static of(customerId: string): ListAddressesQuery {
        return new ListAddressesQuery(customerId);
    }
}
