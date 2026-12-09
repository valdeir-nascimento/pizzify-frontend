import { Command } from '../common/use-case';

export class DeactivateCustomerCommand implements Command {
    private constructor(readonly id: string) {}

    static of(id: string): DeactivateCustomerCommand {
        return new DeactivateCustomerCommand(id);
    }
}
