import { Command } from '../common/use-case';

export class SetDefaultAddressCommand implements Command {
    private constructor(
        readonly customerId: string,
        readonly addressId: string,
    ) {}

    static of(customerId: string, addressId: string): SetDefaultAddressCommand {
        return new SetDefaultAddressCommand(customerId, addressId);
    }
}
