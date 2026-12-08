import { Command } from '../common/use-case';

export class ReactivateAccountCommand implements Command {
    private constructor(readonly id: string) {}

    static of(id: string): ReactivateAccountCommand {
        return new ReactivateAccountCommand(id);
    }
}
