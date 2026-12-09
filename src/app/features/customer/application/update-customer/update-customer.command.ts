import { Command } from '../common/use-case';

export class UpdateCustomerCommand implements Command {
    private constructor(
        readonly id: string,
        readonly nameRaw: string,
        readonly emailRaw: string,
        readonly phoneRaw: string,
    ) {}

    static of(
        id: string,
        nameRaw: string,
        emailRaw: string,
        phoneRaw: string,
    ): UpdateCustomerCommand {
        return new UpdateCustomerCommand(id, nameRaw, emailRaw, phoneRaw);
    }
}
