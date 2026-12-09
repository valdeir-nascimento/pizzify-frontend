import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { Customer } from '../../domain/customer';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { CustomerView } from '../common/views';
import { UseCase } from '../common/use-case';
import { CustomersGateway } from '../ports/customers.gateway';
import { UpdateCustomerCommand } from './update-customer.command';

@Injectable()
export class UpdateCustomerUseCase implements UseCase<UpdateCustomerCommand, CustomerView> {
    private readonly gateway = inject(CustomersGateway);

    async execute(command: UpdateCustomerCommand): Promise<Result<CustomerView>> {
        const validated = captureDomainErrors(() =>
            Customer.normalizeProfile(command.nameRaw, command.emailRaw, command.phoneRaw),
        );
        if (validated.isFailure()) {
            return Result.failure<CustomerView>(validated.notification());
        }
        return this.gateway.update(command);
    }
}
