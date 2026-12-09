import { Result } from '@core/result';
import { CustomerOptionView } from '../common/views';

export abstract class CustomersLookupGateway {
    abstract listActive(): Promise<Result<readonly CustomerOptionView[]>>;
}
