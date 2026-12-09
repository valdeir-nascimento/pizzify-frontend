import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { DeliveryAddressData } from '../../domain/delivery-address';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { AddressView } from '../common/views';
import { UseCase } from '../common/use-case';
import { AddressesGateway } from '../ports/addresses.gateway';
import { UpdateAddressCommand } from './update-address.command';

@Injectable()
export class UpdateAddressUseCase implements UseCase<UpdateAddressCommand, AddressView> {
    private readonly gateway = inject(AddressesGateway);

    async execute(command: UpdateAddressCommand): Promise<Result<AddressView>> {
        const validated = captureDomainErrors(() => DeliveryAddressData.of(command.input));
        if (validated.isFailure()) {
            return Result.failure<AddressView>(validated.notification());
        }
        return this.gateway.update(command.customerId, command.addressId, validated.value());
    }
}
