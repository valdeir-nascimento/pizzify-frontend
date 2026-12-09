import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { KitchenDispatchGateway } from '../ports/kitchen-dispatch.gateway';
import { DispatchToKitchenCommand } from './dispatch-to-kitchen.command';

@Injectable()
export class DispatchToKitchenUseCase implements UseCase<DispatchToKitchenCommand, void> {
    private readonly gateway = inject(KitchenDispatchGateway);

    async execute(command: DispatchToKitchenCommand): Promise<Result<void>> {
        return this.gateway.open(command.orderId);
    }
}
