import { Command } from '../common/use-case';

export class CancelTicketCommand implements Command {
    private constructor(readonly ticketId: string) {}

    static of(ticketId: string): CancelTicketCommand {
        return new CancelTicketCommand(ticketId);
    }
}
