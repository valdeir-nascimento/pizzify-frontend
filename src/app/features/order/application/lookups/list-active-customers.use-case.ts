import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { CustomerOptionView } from '../common/views';
import { CustomersLookupGateway } from '../ports/customers-lookup.gateway';

@Injectable()
export class ListActiveCustomersUseCase {
    private readonly gateway = inject(CustomersLookupGateway);

    async execute(): Promise<Result<readonly CustomerOptionView[]>> {
        return this.gateway.listActive();
    }
}
