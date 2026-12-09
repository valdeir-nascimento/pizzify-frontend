import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { Quantity } from '../../domain/quantity';
import { captureDomainErrors } from '../common/capture-domain-errors';
import { UseCase } from '../common/use-case';
import { MovementView } from '../common/views';
import { InventoryGateway, MovementInput } from '../ports/inventory.gateway';
import { RegisterMovementCommand } from './register-movement.command';

@Injectable()
export class RegisterMovementUseCase implements UseCase<RegisterMovementCommand, MovementView> {
    private readonly gateway = inject(InventoryGateway);

    async execute(command: RegisterMovementCommand): Promise<Result<MovementView>> {
        const built = captureDomainErrors<MovementInput>(() => ({
            type: command.type,
            quantity: Quantity.of(command.quantity).value,
            reason: command.reason,
        }));
        if (built.isFailure()) {
            return Result.failure<MovementView>(built.notification());
        }
        return this.gateway.registerMovement(command.id, built.value());
    }
}
