import { Command } from '../common/use-case';

export class AdvanceOrderCommand implements Command {
    private constructor(readonly id: string) {}

    static of(id: string): AdvanceOrderCommand {
        return new AdvanceOrderCommand(id);
    }
}
