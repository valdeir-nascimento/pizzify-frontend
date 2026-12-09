import { Command } from '../common/use-case';

export class StartPreparationCommand implements Command {
    private constructor(readonly ticketId: string) {}

    static of(ticketId: string): StartPreparationCommand {
        return new StartPreparationCommand(ticketId);
    }
}
