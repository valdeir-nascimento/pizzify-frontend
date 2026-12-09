import { NewOrderInput } from '../../domain/place-order';
import { Command } from '../common/use-case';

export class PlaceOrderCommand implements Command {
    private constructor(readonly input: NewOrderInput) {}

    static of(input: NewOrderInput): PlaceOrderCommand {
        return new PlaceOrderCommand(input);
    }
}
