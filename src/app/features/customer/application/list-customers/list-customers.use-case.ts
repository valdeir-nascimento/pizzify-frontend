import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { CustomerPageView } from '../common/views';
import { UseCase } from '../common/use-case';
import { CustomersGateway } from '../ports/customers.gateway';
import { ListCustomersQuery } from './list-customers.query';

@Injectable()
export class ListCustomersUseCase implements UseCase<ListCustomersQuery, CustomerPageView> {
    private readonly gateway = inject(CustomersGateway);

    execute(query: ListCustomersQuery): Promise<Result<CustomerPageView>> {
        return this.gateway.list(query);
    }
}
