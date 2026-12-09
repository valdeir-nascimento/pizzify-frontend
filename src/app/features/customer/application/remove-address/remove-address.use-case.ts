import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { AddressesGateway } from '../ports/addresses.gateway';
import { RemoveAddressCommand } from './remove-address.command';

@Injectable()
export class RemoveAddressUseCase implements UseCase<RemoveAddressCommand, void> {
    private readonly gateway = inject(AddressesGateway);

    execute(command: RemoveAddressCommand): Promise<Result<void>> {
        return this.gateway.remove(command.customerId, command.addressId);
    }
}
