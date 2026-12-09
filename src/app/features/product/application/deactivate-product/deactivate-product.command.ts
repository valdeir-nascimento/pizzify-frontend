import { Command } from '../common/use-case';

export class DeactivateProductCommand implements Command {
    private constructor(readonly id: string) {}

    static of(id: string): DeactivateProductCommand {
        return new DeactivateProductCommand(id);
    }
}
