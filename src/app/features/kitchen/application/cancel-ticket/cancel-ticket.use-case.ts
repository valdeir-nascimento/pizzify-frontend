import { Injectable, inject } from '@angular/core';
import { Result } from '@core/result';
import { UseCase } from '../common/use-case';
import { KitchenTicketView } from '../common/views';
import { KitchenGateway } from '../ports/kitchen.gateway';
import { CancelTicketCommand } from './cancel-ticket.command';

@Injectable()
export class CancelTicketUseCase implements UseCase<CancelTicketCommand, KitchenTicketView> {
    private readonly gateway = inject(KitchenGateway);

    async execute(command: CancelTicketCommand): Promise<Result<KitchenTicketView>> {
        return this.gateway.cancel(command.ticketId);
    }
}
