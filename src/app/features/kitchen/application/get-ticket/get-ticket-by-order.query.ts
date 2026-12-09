import { Query } from '../common/use-case';

export class GetTicketByOrderQuery implements Query {
    private constructor(readonly orderId: string) {}

    static of(orderId: string): GetTicketByOrderQuery {
        return new GetTicketByOrderQuery(orderId);
    }
}
