import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { AddressView } from '../common/views';
import { UseCase } from '../common/use-case';
import { AddressesGateway } from '../ports/addresses.gateway';
import { ListAddressesQuery } from './list-addresses.query';

@Injectable()
export class ListAddressesUseCase implements UseCase<ListAddressesQuery, readonly AddressView[]> {
    private readonly gateway = inject(AddressesGateway);

    execute(query: ListAddressesQuery): Promise<Result<readonly AddressView[]>> {
        return this.gateway.list(query.customerId);
    }
}
