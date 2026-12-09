import { Result } from '@core/result';
import { OrderDraft } from '../../domain/place-order';
import { OrderPageView, OrderView } from '../common/views';
import { ListOrdersQuery } from '../list-orders/list-orders.query';

export abstract class OrdersGateway {
    abstract place(draft: OrderDraft): Promise<Result<OrderView>>;
    abstract list(query: ListOrdersQuery): Promise<Result<OrderPageView>>;
    abstract get(id: string): Promise<Result<OrderView>>;
    abstract advance(id: string): Promise<Result<OrderView>>;
    abstract cancel(id: string): Promise<Result<OrderView>>;
}
