import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { AddressOptionView } from '../common/views';
import { AddressesLookupGateway } from '../ports/addresses-lookup.gateway';

@Injectable()
export class ListCustomerAddressesUseCase {
    private readonly gateway = inject(AddressesLookupGateway);

    async execute(customerId: string): Promise<Result<readonly AddressOptionView[]>> {
        return this.gateway.listByCustomer(customerId);
    }
}
