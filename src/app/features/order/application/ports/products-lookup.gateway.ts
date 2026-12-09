import { Result } from '@core/result';
import { ProductOptionView } from '../common/views';

export abstract class ProductsLookupGateway {
    abstract listAvailable(): Promise<Result<readonly ProductOptionView[]>>;
}
