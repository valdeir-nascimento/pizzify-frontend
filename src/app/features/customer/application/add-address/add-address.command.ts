import { NewAddressInput } from '../../domain/delivery-address';
import { Command } from '../common/use-case';

export class AddAddressCommand implements Command {
    private constructor(
        readonly customerId: string,
        readonly input: NewAddressInput,
    ) {}

    static of(customerId: string, input: NewAddressInput): AddAddressCommand {
        return new AddAddressCommand(customerId, input);
    }
}
