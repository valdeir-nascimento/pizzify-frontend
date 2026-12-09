import { Result } from '@core/result';
import { ConsumptionView } from '../common/views';

/**
 * ACL do contexto order para a baixa de estoque por pedido (backend 011).
 * Mantida dentro de `features/order` para não importar `features/inventory` (Sheriff):
 * escreve a baixa e consulta o consumo pelo id do pedido.
 */
export abstract class InventoryConsumptionGateway {
    abstract registerConsumption(orderId: string): Promise<Result<ConsumptionView>>;
    abstract getByOrder(orderId: string): Promise<Result<ConsumptionView | null>>;
}
