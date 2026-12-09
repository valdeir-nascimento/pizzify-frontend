import { describe, expect, it } from 'vitest';
import { UnitOfMeasure } from '../../domain/unit-of-measure';
import { MovementType } from '../../domain/movement-type';
import { StockItemStatus } from '../../domain/stock-item-status';
import { InventoryMapper } from '../inventory.mapper';

describe('InventoryMapper', () => {
    it('mapeia StockItemResponse → view com unidade/status traduzidos', () => {
        const view = InventoryMapper.toStockItemView({
            id: 's1',
            name: 'Muçarela',
            unitOfMeasure: 'KILOGRAM',
            currentQuantity: -2,
            minimumQuantity: 5,
            belowMinimum: true,
            status: 'ACTIVE',
            createdAt: '2026-12-09T12:00:00Z',
            updatedAt: '2026-12-09T12:00:00Z',
        });
        expect(view.unit).toBe(UnitOfMeasure.QUILOGRAMA);
        expect(view.status).toBe(StockItemStatus.ATIVO);
        // Saldo lido pode ser negativo (ruptura) — passa direto, sem validação de VO.
        expect(view.currentQuantity).toBe(-2);
    });

    it('mapeia movimentação preservando origem de pedido/produto', () => {
        const view = InventoryMapper.toMovementView({
            id: 'm1',
            stockItemId: 's1',
            type: 'ISSUE',
            quantity: 3,
            reason: null,
            orderId: 'ord-9',
            productId: 'prod-9',
            occurredAt: '2026-12-09T12:30:00Z',
        });
        expect(view.type).toBe(MovementType.SAIDA);
        expect(view.orderId).toBe('ord-9');
        expect(view.productId).toBe('prod-9');
    });

    it('mapeia low-stock com rupture/missingToMinimum', () => {
        const view = InventoryMapper.toLowStockView({
            id: 's1',
            name: 'Molho',
            unitOfMeasure: 'LITER',
            currentQuantity: 0,
            minimumQuantity: 6,
            missingToMinimum: 6,
            rupture: true,
            status: 'ACTIVE',
        });
        expect(view.rupture).toBe(true);
        expect(view.missingToMinimum).toBe(6);
    });
});
