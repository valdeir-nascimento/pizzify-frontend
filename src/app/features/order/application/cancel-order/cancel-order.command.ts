import { Command } from '../common/use-case';

export class CancelOrderCommand implements Command {
    private constructor(readonly id: string) {}

    static of(id: string): CancelOrderCommand {
        return new CancelOrderCommand(id);
    }
}
