import { Command } from '../common/use-case';

export class MarkReadyCommand implements Command {
    private constructor(readonly ticketId: string) {}

    static of(ticketId: string): MarkReadyCommand {
        return new MarkReadyCommand(ticketId);
    }
}
