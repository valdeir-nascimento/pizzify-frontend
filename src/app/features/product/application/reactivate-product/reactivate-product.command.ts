import { Command } from '../common/use-case';

export class ReactivateProductCommand implements Command {
    private constructor(readonly id: string) {}

    static of(id: string): ReactivateProductCommand {
        return new ReactivateProductCommand(id);
    }
}
