import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { KitchenTicketView } from '../common/views';
import { KitchenGateway } from '../ports/kitchen.gateway';
import { StartPreparationCommand } from './start-preparation.command';

@Injectable()
export class StartPreparationUseCase implements UseCase<StartPreparationCommand, KitchenTicketView> {
    private readonly gateway = inject(KitchenGateway);

    async execute(command: StartPreparationCommand): Promise<Result<KitchenTicketView>> {
        return this.gateway.start(command.ticketId);
    }
}
