import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { KitchenTicketView } from '../common/views';
import { KitchenGateway } from '../ports/kitchen.gateway';
import { MarkReadyCommand } from './mark-ready.command';

@Injectable()
export class MarkReadyUseCase implements UseCase<MarkReadyCommand, KitchenTicketView> {
    private readonly gateway = inject(KitchenGateway);

    async execute(command: MarkReadyCommand): Promise<Result<KitchenTicketView>> {
        return this.gateway.ready(command.ticketId);
    }
}
