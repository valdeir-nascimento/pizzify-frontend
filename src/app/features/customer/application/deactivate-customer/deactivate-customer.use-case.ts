import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { CustomerView } from '../common/views';
import { UseCase } from '../common/use-case';
import { CustomersGateway } from '../ports/customers.gateway';
import { DeactivateCustomerCommand } from './deactivate-customer.command';

@Injectable()
export class DeactivateCustomerUseCase implements UseCase<DeactivateCustomerCommand, CustomerView> {
    private readonly gateway = inject(CustomersGateway);

    execute(command: DeactivateCustomerCommand): Promise<Result<CustomerView>> {
        return this.gateway.deactivate(command);
    }
}
