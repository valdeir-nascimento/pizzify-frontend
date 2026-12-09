import { Result } from '@core/result';
import { ProductOptionView } from '../common/views';

/**
 * ACL de leitura do catálogo (004): lista os produtos para a ficha técnica.
 * Mantida dentro de `features/inventory` para não importar `features/product` (Sheriff).
 */
export abstract class ProductsLookupGateway {
    abstract listAvailable(): Promise<Result<readonly ProductOptionView[]>>;
}
