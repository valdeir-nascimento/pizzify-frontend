import { Command } from '../common/use-case';

export class RemoveAddressCommand implements Command {
    private constructor(
        readonly customerId: string,
        readonly addressId: string,
    ) {}

    static of(customerId: string, addressId: string): RemoveAddressCommand {
        return new RemoveAddressCommand(customerId, addressId);
    }
}
