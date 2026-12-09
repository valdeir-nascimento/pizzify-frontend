import { Result } from '@core/result';

/**
 * ACL de escrita: despacha um pedido para a cozinha (abre a comanda no backend 006).
 * Mantida dentro de `features/order` para não importar `features/kitchen` (Sheriff).
 */
export abstract class KitchenDispatchGateway {
    abstract open(orderId: string): Promise<Result<void>>;
}
