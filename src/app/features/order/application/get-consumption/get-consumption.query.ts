import { Query } from '../common/use-case';

export class GetConsumptionQuery implements Query {
    private constructor(readonly orderId: string) {}

    static of(orderId: string): GetConsumptionQuery {
        return new GetConsumptionQuery(orderId);
    }
}
