import { Command } from '../common/use-case';

export class DeactivateCategoryCommand implements Command {
    private constructor(readonly id: string) {}

    static of(id: string): DeactivateCategoryCommand {
        return new DeactivateCategoryCommand(id);
    }
}
