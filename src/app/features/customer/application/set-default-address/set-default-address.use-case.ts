import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { AddressView } from '../common/views';
import { UseCase } from '../common/use-case';
import { AddressesGateway } from '../ports/addresses.gateway';
import { SetDefaultAddressCommand } from './set-default-address.command';

@Injectable()
export class SetDefaultAddressUseCase implements UseCase<SetDefaultAddressCommand, AddressView> {
    private readonly gateway = inject(AddressesGateway);

    execute(command: SetDefaultAddressCommand): Promise<Result<AddressView>> {
        return this.gateway.setDefault(command.customerId, command.addressId);
    }
}
