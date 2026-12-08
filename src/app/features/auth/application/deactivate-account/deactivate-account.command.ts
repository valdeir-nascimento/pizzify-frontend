import { Command } from '../common/use-case';

export class DeactivateAccountCommand implements Command {
    private constructor(readonly id: string) {}

    static of(id: string): DeactivateAccountCommand {
        return new DeactivateAccountCommand(id);
    }
}
