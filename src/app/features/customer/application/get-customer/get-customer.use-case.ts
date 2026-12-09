import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { CustomerView } from '../common/views';
import { UseCase } from '../common/use-case';
import { CustomersGateway } from '../ports/customers.gateway';
import { GetCustomerQuery } from './get-customer.query';

@Injectable()
export class GetCustomerUseCase implements UseCase<GetCustomerQuery, CustomerView> {
    private readonly gateway = inject(CustomersGateway);

    execute(query: GetCustomerQuery): Promise<Result<CustomerView>> {
        return this.gateway.get(query);
    }
}
