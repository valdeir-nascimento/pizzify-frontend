import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { Customer } from '../../domain/customer';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { CustomerView } from '../common/views';
import { UseCase } from '../common/use-case';
import { CustomersGateway } from '../ports/customers.gateway';
import { CreateCustomerCommand } from './create-customer.command';

@Injectable()
export class CreateCustomerUseCase implements UseCase<CreateCustomerCommand, CustomerView> {
    private readonly gateway = inject(CustomersGateway);

    async execute(command: CreateCustomerCommand): Promise<Result<CustomerView>> {
        const validated = captureDomainErrors(() =>
            Customer.create(command.nameRaw, command.emailRaw, command.phoneRaw, command.addresses),
        );
        if (validated.isFailure()) {
            return Result.failure<CustomerView>(validated.notification());
        }
        return this.gateway.create(command);
    }
}
