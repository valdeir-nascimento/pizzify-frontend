import { NewAddressInput } from '../../domain/delivery-address';
import { Command } from '../common/use-case';

export class UpdateAddressCommand implements Command {
    private constructor(
        readonly customerId: string,
        readonly addressId: string,
        readonly input: NewAddressInput,
    ) {}

    static of(customerId: string, addressId: string, input: NewAddressInput): UpdateAddressCommand {
        return new UpdateAddressCommand(customerId, addressId, input);
    }
}
