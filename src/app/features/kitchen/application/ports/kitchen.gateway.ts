import { Result } from '@core/result';
import { KitchenQueuePageView, KitchenTicketView } from '../common/views';
import { ListProductionQueueQuery } from '../list-queue/list-queue.query';

export abstract class KitchenGateway {
    abstract queue(query: ListProductionQueueQuery): Promise<Result<KitchenQueuePageView>>;
    abstract getByOrder(orderId: string): Promise<Result<KitchenTicketView>>;
    abstract start(ticketId: string): Promise<Result<KitchenTicketView>>;
    abstract ready(ticketId: string): Promise<Result<KitchenTicketView>>;
    abstract cancel(ticketId: string): Promise<Result<KitchenTicketView>>;
}
