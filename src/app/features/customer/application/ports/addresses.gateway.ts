import { Result } from '@core/result';
import { DeliveryAddressData } from '../../domain/delivery-address';
import { AddressView } from '../common/views';

export abstract class AddressesGateway {
    abstract list(customerId: string): Promise<Result<readonly AddressView[]>>;

    abstract add(customerId: string, data: DeliveryAddressData): Promise<Result<AddressView>>;

    abstract update(
        customerId: string,
        addressId: string,
        data: DeliveryAddressData,
    ): Promise<Result<AddressView>>;
    abstract remove(customerId: string, addressId: string): Promise<Result<void>>;

    abstract setDefault(customerId: string, addressId: string): Promise<Result<AddressView>>;
}
