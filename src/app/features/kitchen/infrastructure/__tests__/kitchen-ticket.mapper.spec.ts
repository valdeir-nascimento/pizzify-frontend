import { ProductionStatus } from '../../domain/production-status';
import { aKitchenPage, aKitchenTicketBody, aTicketItemBody } from '@testing/builders/kitchen-ticket.builder';
import { KitchenTicketMapper } from '../kitchen-ticket.mapper';

describe('KitchenTicketMapper', () => {
    it('mapeia a comanda: status traduzido, itens e carimbos', () => {
        const body = aKitchenTicketBody({
            id: 'tkt-9',
            orderId: 'ord-9',
            status: 'IN_PROGRESS',
            items: [aTicketItemBody({ productId: 'p1', productName: 'Calabresa', quantity: 3 })],
            startedAt: '2026-12-09T12:05:00Z',
        });

        const view = KitchenTicketMapper.toView(body);

        expect(view.id).toBe('tkt-9');
        expect(view.orderId).toBe('ord-9');
        expect(view.status).toBe(ProductionStatus.NO_FORNO);
        expect(view.items).toEqual([{ productId: 'p1', productName: 'Calabresa', quantity: 3 }]);
        expect(view.startedAt).toBe('2026-12-09T12:05:00Z');
        expect(view.readyAt).toBeNull();
        expect(view.cancelledAt).toBeNull();
    });

    it('mapeia a página preservando a paginação', () => {
        const page = aKitchenPage([aKitchenTicketBody({ id: 't1' }), aKitchenTicketBody({ id: 't2' })]);
        const view = KitchenTicketMapper.toPageView(page);
        expect(view.content.map((t) => t.id)).toEqual(['t1', 't2']);
        expect(view.totalElements).toBe(2);
    });
});
