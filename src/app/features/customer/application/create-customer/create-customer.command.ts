import { NewAddressInput } from '../../domain/delivery-address';
import { Command } from '../common/use-case';

export class CreateCustomerCommand implements Command {
    private constructor(
        readonly nameRaw: string,
        readonly emailRaw: string,
        readonly phoneRaw: string,
        readonly addresses: readonly NewAddressInput[],
    ) {}

    static of(
        nameRaw: string,
        emailRaw: string,
        phoneRaw: string,
        addresses: readonly NewAddressInput[],
    ): CreateCustomerCommand {
        return new CreateCustomerCommand(nameRaw, emailRaw, phoneRaw, addresses);
    }
}
