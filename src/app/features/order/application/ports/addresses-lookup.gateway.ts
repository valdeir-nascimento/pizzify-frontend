import { Result } from '@core/result';
import { AddressOptionView } from '../common/views';

export abstract class AddressesLookupGateway {
    abstract listByCustomer(customerId: string): Promise<Result<readonly AddressOptionView[]>>;
}
