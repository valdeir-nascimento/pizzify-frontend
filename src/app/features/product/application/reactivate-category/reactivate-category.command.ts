import { Command } from '../common/use-case';

export class ReactivateCategoryCommand implements Command {
    private constructor(readonly id: string) {}

    static of(id: string): ReactivateCategoryCommand {
        return new ReactivateCategoryCommand(id);
    }
}
